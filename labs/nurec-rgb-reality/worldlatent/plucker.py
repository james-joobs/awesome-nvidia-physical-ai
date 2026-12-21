"""Decoded Plucker rays → calibrated cameras and temporal3D point maps.

This is a model-independent geometry bridge, not a WorldVAE or learned latent
extractor. Inputs must already be decoded into a shared world coordinate frame:
unit directions d, moments m = camera_center cross d, and positive camera-Z
(or explicitly ray-distance) depth. Unknown neural normalization must be undone
by the official model adapter before calling this module.
"""
import numpy as np
from scipy.linalg import rq


def pixel_grid(height,width):
    y,x=np.mgrid[:height,:width];return np.stack([x+.5,y+.5,np.ones_like(x)],axis=-1).astype(float)


def recover_camera(directions,moments,K=None,max_samples=2048):
    shape=directions.shape
    if len(shape)!=3 or shape[-1]!=3 or moments.shape!=shape:raise ValueError('Use aligned HxWx3 ray direction/moment maps')
    h,w=shape[:2];d=np.asarray(directions,float).reshape(-1,3);m=np.asarray(moments,float).reshape(-1,3)
    valid=np.isfinite(d).all(-1)&np.isfinite(m).all(-1)&(np.linalg.norm(d,axis=-1)>1e-8)
    ids=np.flatnonzero(valid)
    if len(ids)<12:raise ValueError('Insufficient finite rays')
    ids=ids[np.linspace(0,len(ids)-1,min(len(ids),max_samples)).astype(int)]
    d,m=d[ids],m[ids];norm=np.linalg.norm(d,axis=1,keepdims=True);d=d/norm;m=m/norm
    # d x m = (I - dd^T)c for the common pinhole center c.
    A=np.eye(3)[None]-d[:,:,None]*d[:,None,:];normal=A.sum(0)
    if np.linalg.cond(normal)>1e8:raise ValueError('Ray bundle is degenerate; cannot identify camera center')
    center=np.linalg.solve(normal,np.cross(d,m).sum(0))
    pixels=pixel_grid(h,w).reshape(-1,3)[ids]
    if K is None:
        # Homogeneous line-direction DLT with pixel normalization; then RQ
        # decomposes the inverse ray mapping into K and world-to-camera R.
        N=np.array([[1/w,0,-.5],[0,1/h,-.5],[0,0,1]])
        p=pixels@N.T
        skew=np.zeros((len(d),3,3));skew[:,0,1]=-d[:,2];skew[:,0,2]=d[:,1];skew[:,1,0]=d[:,2];skew[:,1,2]=-d[:,0];skew[:,2,0]=-d[:,1];skew[:,2,1]=d[:,0]
        system=np.einsum('nij,nk->nijk',skew,p).reshape(-1,9)
        _,singular,vt=np.linalg.svd(system,full_matrices=False)
        if singular[-2]<1e-8:raise ValueError('Ray geometry does not constrain a pinhole camera')
        ray_map=vt[-1].reshape(3,3)@N
        if np.linalg.det(ray_map)<0:ray_map=-ray_map
        intrinsic,world_to_camera=rq(np.linalg.inv(ray_map));sign=np.diag(np.where(np.diag(intrinsic)<0,-1.,1.));intrinsic=intrinsic@sign;world_to_camera=sign@world_to_camera
        intrinsic/=intrinsic[2,2];rotation=world_to_camera.T
    else:
        intrinsic=np.asarray(K,float)
        if intrinsic.shape!=(3,3) or not np.isfinite(intrinsic).all() or np.linalg.det(intrinsic)<=0:raise ValueError('Invalid reference intrinsics')
        camera_rays=pixels@np.linalg.inv(intrinsic).T;camera_rays/=np.linalg.norm(camera_rays,axis=-1,keepdims=True)
        u,_,vt=np.linalg.svd(camera_rays.T@d);correction=np.diag([1,1,np.linalg.det(vt.T@u.T)]);rotation=vt.T@correction@u.T
    predicted=pixels@np.linalg.inv(intrinsic).T@rotation.T;predicted/=np.linalg.norm(predicted,axis=-1,keepdims=True)
    angle=np.rad2deg(np.arccos(np.clip(np.sum(predicted*d,axis=-1),-1,1)))
    if np.linalg.det(rotation)<.99 or float(np.median(angle))>5:raise ValueError('Decoded rays do not agree with an OpenCV pinhole camera')
    pose=np.eye(4);pose[:3,:3]=rotation;pose[:3,3]=center
    return intrinsic,pose,{'sampled_rays':len(ids),'direction_median_degrees':float(np.median(angle)),'moment_median_residual':float(np.median(np.linalg.norm(m-np.cross(center,d),axis=-1)))}


def unproject(depth,directions,pose,depth_kind):
    depth=np.asarray(depth,float);d=np.asarray(directions,float)
    if d.shape!=(*depth.shape,3) or pose.shape!=(4,4):raise ValueError('Depth/ray/camera dimensions differ')
    norm=np.linalg.norm(d,axis=-1);valid=np.isfinite(depth)&(depth>0)&np.isfinite(d).all(-1)&(norm>1e-8)
    d=d/np.maximum(norm[...,None],1e-8)
    if depth_kind=='camera_z':
        cosine=(d@pose[:3,:3])[...,2];valid&=cosine>1e-5;distance=depth/np.maximum(cosine,1e-5)
    elif depth_kind=='ray_distance':distance=depth
    else:raise ValueError('Specify camera_z or ray_distance; never infer depth convention')
    points=pose[:3,3]+d*distance[...,None];points[~valid]=np.nan
    return points,valid


def first_camera_to_ego(pose):
    right,down,forward=pose[:3,:3].T
    T=np.eye(4);T[:3,:3]=np.stack([forward,-right,-down]);T[:3,3]=-T[:3,:3]@pose[:3,3]
    return T
