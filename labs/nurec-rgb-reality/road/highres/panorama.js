import * as THREE from 'three';

// Fill gaps and feather the distant horizon. Beyond the observed elevation band,
// retain the reconstructed sky. Intersect downward rays with the road.
export function panoramaLayer(scene, url, toggle, sky, first, last) {
  const video = document.createElement('video');
  video.crossOrigin = 'anonymous'; // the file may come from another address, and WebGL reads it
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  const texture = new THREE.VideoTexture(video);
  texture.wrapS = THREE.RepeatWrapping;
  texture.colorSpace = THREE.NoColorSpace;
  const uniforms = {
    panorama: { value: texture },
    sky: { value: sky },
    origin: { value: new THREE.Vector3() },
    heading: { value: new THREE.Vector3() },
    rightAxis: { value: new THREE.Vector3() },
    upAxis: { value: new THREE.Vector3() },
  };
  const material = new THREE.ShaderMaterial({
    uniforms, side: THREE.BackSide, depthWrite: false, depthTest: false,
    vertexShader: `
      varying vec3 direction;
      void main(){
        direction = position;
        vec4 clip = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.);
        gl_Position = clip.xyww;
      }`,
    fragmentShader: `
      varying vec3 direction;
      uniform vec3 origin, heading, rightAxis, upAxis;
      uniform sampler2D panorama, sky;
      void main(){
        vec3 ray = normalize(direction);
        vec3 delta = cameraPosition - origin;
        // Distant shell for the horizon, ground plane below it.
        float b = dot(delta,ray);
        float d = sqrt(max(0., b*b+1600.-dot(delta,delta))) - b;
        if(ray.z < -.001) d = min(d, -cameraPosition.z/ray.z);
        vec3 v = normalize(delta + ray*d);
        float h = asin(clamp(dot(v,upAxis),-1.,1.));
        if(abs(h) > .457) discard;
        float a = atan(dot(v,rightAxis),dot(v,heading));
        vec2 uv = vec2(.5+a/6.2831853,.5+h*3840./(560.*6.2831853));
        // Match the 0.86 tone curve used by the splats (video uses 0.72).
        vec3 rgb = pow(texture2D(panorama,uv).rgb, vec3(.86/.72));
        vec3 linearRGB = sRGBTransferEOTF(vec4(rgb,1.)).rgb;
        vec2 skyUV = vec2(.5+atan(ray.y,ray.x)/6.2831853,.5+asin(ray.z)/3.14159265);
        gl_FragColor = vec4(mix(linearRGB,texture2D(sky,skyUV).rgb,smoothstep(.34,.456,abs(h))),1.);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1,48,24),material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -99;
  mesh.visible = false;
  // Keep depth-tested objects (the road and the vehicle) in front.
  const detail = material.clone();
  detail.uniforms = uniforms;
  detail.transparent = true;
  detail.depthTest = true;
  detail.fragmentShader = material.fragmentShader.replace(
    '#include <colorspace_fragment>',
    `#include <colorspace_fragment>
     float offAxis = length(delta - dot(delta,ray)*ray);
     float weight = 1. - smoothstep(0.5, 8., offAxis);
     float band = 1. - smoothstep(.29,.45,abs(h));
     gl_FragColor.a = band * weight * (.36 + .45 * exp(-length(delta)*.33));`
  );
  const horizon = new THREE.Mesh(mesh.geometry, detail);
  horizon.frustumCulled = false;
  horizon.renderOrder = 999;
  scene.add(mesh, horizon);
  let target = 0;
  let active = false;
  const sync = () => {
    if (video.readyState < 1 || video.seeking) return;
    if (Math.abs(video.currentTime-target) > (active ? .12 : .025)) video.currentTime = target;
  };
  video.onloadedmetadata = sync;
  video.onseeked = sync;
  video.onerror = () => { toggle.checked = false; toggle.disabled = true; };
  video.src = url;

  toggle.checked = true;
  toggle.disabled = false;
  return {
    get ready() { return mesh.visible; },
    pose(position, forward, right, frame) {
      uniforms.origin.value.copy(position);
      uniforms.heading.value.copy(forward);
      uniforms.rightAxis.value.copy(right).normalize();
      uniforms.upAxis.value.crossVectors(right,forward).normalize();
      target = THREE.MathUtils.clamp((frame-first)/10,0,(last-first)/10);
      sync();
    },
    update(playing, visible) {
      horizon.visible = mesh.visible = toggle.checked && video.readyState >= 2;
      const run = playing && visible && toggle.checked && target < (last-first)/10;
      if (active !== run) {
        active = run;
        if (active) video.play().catch(() => { active = false; });
        else { video.pause(); sync(); }
      }
    },
    dispose() {
      video.onseeked = video.onerror = video.onloadedmetadata = null;
      video.pause();
      video.removeAttribute('src');
      video.load();
      horizon.removeFromParent();
      detail.dispose();
      mesh.removeFromParent();
      mesh.geometry.dispose();
      material.dispose();
      texture.dispose();
    },
  };
}
