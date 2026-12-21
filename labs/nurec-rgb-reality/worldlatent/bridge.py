"""Convert decoded RGB/depth/Plucker output into a temporal Reality View bundle.

No diffusion inference or learned4D latent extraction occurs here. This module
cannot accept a base-Wan RGB latent, encoded depth colours, or paper demo videos
as a substitute for decoded modality tensors.
"""
import argparse,hashlib,json
from pathlib import Path
import numpy as np
from plucker import recover_camera,unproject,first_camera_to_ego


def main():
    p=argparse.ArgumentParser();p.add_argument('--decoded',type=Path,required=True);p.add_argument('--metadata',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--stride',type=int,default=4);a=p.parse_args()
    meta=json.loads(a.metadata.read_text());kind=meta['depth_kind'];units=meta['units']
    if meta.get('producer')=='WorldLatent' and meta.get('model_inference_performed'):
        for key in ['worldvae_sha256','worldlatent_dit_sha256']:
            value=meta.get(key,'')
            if len(value)!=64 or any(c not in '0123456789abcdef' for c in value):raise ValueError('Both trained checkpoint hashes must be recorded; base Wan is insufficient')
    if a.out.exists():raise ValueError('Choose a fresh output directory')
    if not isinstance(a.stride,int) or a.stride<1:raise ValueError('Use a positive sampling stride')
    z=np.load(a.decoded,allow_pickle=False);required=['rgb','depth','ray_d','ray_m','times']
    if any(k not in z for k in required):raise ValueError('Need decoded rgb/depth/ray_d/ray_m/times; latent-only arrays are not renderable geometry')
    rgb=z['rgb'];depth=z['depth'];d=z['ray_d'];m=z['ray_m'];times=z['times']
    if rgb.dtype!=np.uint8 or len(rgb.shape)!=4 or rgb.shape[-1]!=3:raise ValueError('Use RGB uint8[T,H,W,3]')
    T,H,W,_=rgb.shape
    if T!=17 or depth.shape!=(T,H,W) or d.shape!=rgb.shape or m.shape!=rgb.shape or times.shape!=(T,) or not np.isfinite(times).all() or np.any(np.diff(times)<=0):raise ValueError('Use17 aligned frames with increasing timestamps and matching decoded arrays')
    K=z['intrinsics'] if 'intrinsics' in z else None
    if K is not None and K.shape!=(T,3,3):raise ValueError('Intrinsics must be T,3,3')
    points=[];valid=[];poses=[];intrinsics=[];diagnostics=[]
    for t in range(T):
        k,pose,report=recover_camera(d[t],m[t],K[t] if K is not None else None)
        xyz,mask=unproject(depth[t],d[t],pose,kind);points.append(xyz[::a.stride,::a.stride]);valid.append(mask[::a.stride,::a.stride]);poses.append(pose);intrinsics.append(k);diagnostics.append(report)
    points=np.asarray(points);poses=np.asarray(poses);anchor=first_camera_to_ego(poses[0]);points=points@anchor[:3,:3].T+anchor[:3,3];poses=anchor@poses
    a.out.mkdir(parents=True);np.savez_compressed(a.out/'temporal-geometry.npz',points=points.astype(np.float32),valid=np.asarray(valid),rgb=rgb[:,::a.stride,::a.stride],times=times,intrinsics=np.asarray(intrinsics),camera_to_ego=poses,world_to_ego=anchor)
    receipt={'schema':1,'producer':meta['producer'],'model_inference_performed':meta.get('model_inference_performed',False),'frames':T,'source_shape':list(rgb.shape),'sampled_point_shape':list(points.shape),'depth_kind':kind,'units':units,'coordinates':'First-camera anchored X forward, Y left, Z up; original scale retained','source_decoded_sha256':hashlib.sha256(a.decoded.read_bytes()).hexdigest(),'diagnostics':diagnostics,'output_sha256':hashlib.sha256((a.out/'temporal-geometry.npz').read_bytes()).hexdigest(),'scope':'Decoded-modality bridge only. It does not recover missing learned WorldVAE weights, infer unseen surfaces, replace geometry with generated RGB, or claim metric/physical accuracy.'};(a.out/'receipt.json').write_text(json.dumps(receipt,indent=2)+'\n');print('DECODED_MODALITY_BRIDGE',T,meta['producer'],receipt['model_inference_performed'])


if __name__=='__main__':main()
