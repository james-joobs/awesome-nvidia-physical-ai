"""Prepare17 real RGB frames and transformed reference intrinsics, no inference.

This input contract awaits the official WorldLatent preprocessing code. Source
poses are RGB/SfM estimates for comparison, never a model prediction or truth.
"""
import argparse,hashlib,json,subprocess
from fractions import Fraction
from pathlib import Path
import numpy as np
from PIL import Image


def main():
    p=argparse.ArgumentParser();p.add_argument('--scene',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--images',type=Path);p.add_argument('--start',type=int,default=0);a=p.parse_args()
    scene=a.scene.resolve();images=(a.images or scene/'camera').resolve();data=json.loads((scene/'cameras.json').read_text());frames=data['frames'][a.start:a.start+17]
    if len(frames)!=17:raise ValueError('Need17 consecutive source frames')
    if a.out.exists():raise ValueError('Choose a fresh folder to preserve earlier results')
    times=np.asarray([f['time_seconds'] for f in frames],float);delta=np.diff(times)
    if min(delta)<=0 or not np.allclose(delta,delta[0],atol=1e-6):raise ValueError('This video export requires regular increasing source timestamps')
    a.out.mkdir(parents=True);(a.out/'rgb').mkdir();records=[];Ks=[];poses=[]
    for i,frame in enumerate(frames):
        source=(images/frame['image']).resolve()
        if not source.is_relative_to(images):raise ValueError('Source path leaves the camera folder')
        image=Image.open(source).convert('RGB');w,h=image.size
        cal_w,cal_h=frame['image_size'];image_transform=np.diag([w/cal_w,h/cal_h,1.])
        side=min(w,h);left=(w-side)//2;top=(h-side)//2;image=image.crop((left,top,left+side,top+side)).resize((512,512),Image.Resampling.LANCZOS)
        dest=a.out/'rgb'/f'{i:06d}.png';image.save(dest,compress_level=1)
        scale=512/side;transform=np.array([[scale,0,-left*scale],[0,scale,-top*scale],[0,0,1]],float);K=transform@image_transform@np.asarray(frame['K'],float)
        C=np.eye(4);C[:3,:3]=frame['camera_rotation_opencv'];C[:3,3]=frame['camera_position'];Ks.append(K);poses.append(C)
        records.append({'frame':i,'source_image':frame['image'],'source_sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'output_sha256':hashlib.sha256(dest.read_bytes()).hexdigest(),'source_time_seconds':frame['time_seconds'],'loaded_image_size':[w,h],'calibration_image_size':[cal_w,cal_h],'calibration_to_loaded_image':image_transform.tolist(),'crop_xywh':[left,top,side,side],'resize':[512,512],'pixel_transform':transform.tolist(),'K_crop':K.tolist()})
    fps=Fraction(1/float(delta[0])).limit_denominator(1000)
    subprocess.run(['ffmpeg','-v','error','-n','-framerate',str(fps),'-i',str(a.out/'rgb/%06d.png'),'-frames:v','17','-an','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',str(a.out/'input.mp4')],check=True)
    np.savez_compressed(a.out/'reference-cameras.npz',intrinsics=np.asarray(Ks),camera_to_world=np.asarray(poses),source_times=times)
    (a.out/'input.json').write_text(json.dumps({'schema':1,'kind':'real_rgb_input_only','model_inference_performed':False,'frames':records,'shape':[17,512,512,3],'fps':str(fps),'source_time_basis':'Existing lab nominal frame times (frame-name/10); no imported sensor timestamps','source_span_seconds':float(times[-1]-times[0]),'encoded_duration_seconds':float(17/fps),'camera_source':data['source_camera'],'units':data['units'],'reference_pose_is_ground_truth':False,'preprocessing_status':'Provisional center crop with matching intrinsics; official model preprocessing is not released','source':'PandaSet camera RGB; see the parent lab sources and dataset terms'},indent=2)+'\n')
    print('PREPARED_REAL_INPUT_ONLY',17,str(fps),float(times[-1]-times[0]))


if __name__=='__main__':main()
