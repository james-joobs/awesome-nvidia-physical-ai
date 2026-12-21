import unittest
import numpy as np
from scipy.spatial.transform import Rotation
from plucker import pixel_grid,recover_camera,unproject,first_camera_to_ego


def fixture():
    h,w=24,32;K=np.array([[38,0,15.2],[0,40,12.8],[0,0,1.]])
    R=Rotation.from_euler('xyz',[.2,-.3,.6]).as_matrix();c=np.array([1.2,-.8,.4]);rays=pixel_grid(h,w)@np.linalg.inv(K).T@R.T;rays/=np.linalg.norm(rays,axis=-1,keepdims=True)
    return K,R,c,rays,np.cross(c,rays)


class PluckerTests(unittest.TestCase):
    def test_recover_camera_without_intrinsics(self):
        K,R,c,d,m=fixture();estimated,pose,report=recover_camera(d,m)
        np.testing.assert_allclose(estimated,K,atol=1e-7);np.testing.assert_allclose(pose[:3,:3],R,atol=1e-7);np.testing.assert_allclose(pose[:3,3],c,atol=1e-7)
        self.assertLess(report['direction_median_degrees'],1e-5)
    def test_reference_intrinsics_and_homogeneous_ray_scale(self):
        K,R,c,d,m=fixture();estimated,pose,_=recover_camera(d*2,m*2,K)
        np.testing.assert_allclose(estimated,K);np.testing.assert_allclose(pose[:3,:3],R,atol=1e-7);np.testing.assert_allclose(pose[:3,3],c,atol=1e-7)
    def test_z_depth_is_not_ray_distance_at_the_edge(self):
        K,R,c,d,m=fixture();_,pose,_=recover_camera(d,m,K);z=np.full(d.shape[:2],3.)
        p,mask=unproject(z,d,pose,'camera_z');np.testing.assert_allclose(((p-c)@R)[...,2],3.,atol=1e-7)
        ray,_=unproject(z,d,pose,'ray_distance');self.assertGreater(np.max(np.linalg.norm(p-ray,axis=-1)),.1);self.assertTrue(mask.all())
    def test_ego_transform_preserves_first_camera_origin_and_direction(self):
        K,R,c,d,m=fixture();_,pose,_=recover_camera(d,m,K);T=first_camera_to_ego(pose)
        np.testing.assert_allclose(T[:3,:3]@c+T[:3,3],0,atol=1e-7);np.testing.assert_allclose(T[:3,:3]@R[:,2],[1,0,0],atol=1e-7);self.assertAlmostEqual(np.linalg.det(T[:3,:3]),1)
    def test_missing_or_degenerate_rays_are_rejected(self):
        d=np.zeros((24,32,3));m=d.copy()
        with self.assertRaises(ValueError):recover_camera(d,m)
        d[...,2]=1
        with self.assertRaises(ValueError):recover_camera(d,m)
    def test_depth_convention_and_invalid_pixels(self):
        K,R,c,d,m=fixture();_,pose,_=recover_camera(d,m,K);depth=np.ones(d.shape[:2]);depth[0,:3]=[0,-1,np.nan]
        points,valid=unproject(depth,d,pose,'camera_z');self.assertFalse(valid[0,:3].any());self.assertTrue(np.isnan(points[0,:3]).all())
        with self.assertRaises(ValueError):unproject(depth,d,pose,'unknown')


if __name__=='__main__':unittest.main()
