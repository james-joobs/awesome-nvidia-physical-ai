import json,subprocess,sys,tempfile,unittest
from pathlib import Path
import numpy as np
from test_plucker import fixture
HERE=Path(__file__).resolve().parent


class BridgeTests(unittest.TestCase):
    def test_synthetic_decoded_bundle_never_claims_model_inference(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp);K,R,c,d,m=fixture();T=17
            centers=np.array([c+R[:,2]*i*.05 for i in range(T)]);ds=np.repeat(d[None],T,0);ms=np.cross(centers[:,None,None],ds)
            np.savez_compressed(root/'decoded.npz',rgb=np.zeros((T,*d.shape),np.uint8),depth=np.full((T,*d.shape[:2]),3.,np.float32),ray_d=ds,ray_m=ms,times=np.arange(T)/8)
            (root/'metadata.json').write_text(json.dumps({'producer':'synthetic-camera-control','model_inference_performed':False,'depth_kind':'camera_z','units':'known synthetic units'}))
            subprocess.run([sys.executable,str(HERE/'bridge.py'),'--decoded',str(root/'decoded.npz'),'--metadata',str(root/'metadata.json'),'--out',str(root/'out')],check=True,capture_output=True)
            result=json.loads((root/'out/receipt.json').read_text());self.assertFalse(result['model_inference_performed']);self.assertEqual(result['frames'],17)
            data=np.load(root/'out/temporal-geometry.npz');expected=np.array([[0,0,1,0],[-1,0,0,0],[0,-1,0,0],[0,0,0,1.]])
            np.testing.assert_allclose(data['camera_to_ego'][0],expected,atol=1e-7)
            # Last camera moved0.8 units forward in the first-camera gauge.
            np.testing.assert_allclose(data['camera_to_ego'][-1,:3,3],[.8,0,0],atol=1e-7)
    def test_latent_only_file_is_not_accepted_as_geometry(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp);np.savez_compressed(root/'latent.npz',latent=np.zeros((5,64,64,32),np.float16));(root/'metadata.json').write_text(json.dumps({'producer':'unverified-base-Wan','model_inference_performed':False,'depth_kind':'camera_z','units':'unknown'}))
            result=subprocess.run([sys.executable,str(HERE/'bridge.py'),'--decoded',str(root/'latent.npz'),'--metadata',str(root/'metadata.json'),'--out',str(root/'out')],capture_output=True,text=True)
            self.assertNotEqual(result.returncode,0);self.assertFalse((root/'out').exists());self.assertIn('latent-only',result.stderr)
    def test_worldlatent_inference_claim_requires_both_trained_checkpoint_hashes(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp);(root/'metadata.json').write_text(json.dumps({'producer':'WorldLatent','model_inference_performed':True,'depth_kind':'camera_z','units':'unknown'}))
            result=subprocess.run([sys.executable,str(HERE/'bridge.py'),'--decoded',str(root/'absent.npz'),'--metadata',str(root/'metadata.json'),'--out',str(root/'out')],capture_output=True,text=True)
            self.assertNotEqual(result.returncode,0);self.assertIn('Both trained checkpoint hashes',result.stderr)


if __name__=='__main__':unittest.main()
