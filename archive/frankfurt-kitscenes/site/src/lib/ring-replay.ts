// Equirectangular band around the horizon. Only upload new decoded frames.
function renderer(canvas: HTMLCanvasElement, video: HTMLVideoElement) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false })!;
  if (!gl || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 3840) throw Error("WebGL2");
  const program = gl.createProgram()!;
  function shader(type: number, body: string) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, "#version 300 es\n" + body);
    gl.compileShader(s);
    gl.attachShader(program, s);
  }
  shader(
    gl.VERTEX_SHADER,
    `out vec2 xy;
  void main(){
    xy=vec2(gl_VertexID==1?3.:-1., gl_VertexID==2?3.:-1.);
    gl_Position=vec4(xy,0.,1.);
  }`,
  );
  shader(
    gl.FRAGMENT_SHADER,
    `precision highp float;
  in vec2 xy;
  uniform sampler2D frame;
  uniform vec4 view;
  out vec4 color;
  void main(){
    vec3 ray=normalize(vec3(xy*view.zw,1.));
    float c=cos(view.y),s=sin(view.y);
    float y=c*ray.y+s*ray.z;
    float z=c*ray.z-s*ray.y;
    vec2 uv=vec2(.5+(atan(ray.x,z)+view.x)/6.2831853,.5-asin(y)*3840./(560.*6.2831853));
    color=texture(frame,uv);
  }`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error("Shader");
  gl.useProgram(program);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const view = gl.getUniformLocation(program, "view");
  return (yaw: number, pitch: number, zoom: boolean, upload: boolean) => {
    const w = Math.min(1440, Math.round(canvas.clientWidth * devicePixelRatio));
    const h = Math.round((w * canvas.clientHeight) / canvas.clientWidth);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    if (upload)
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        video,
      );
    const f = Math.tan(zoom ? 0.18 : 0.36);
    gl.uniform4f(view, yaw, pitch, (f * w) / h, f);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

export function setupRing(root: HTMLElement) {
  const q = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const canvas = q<HTMLCanvasElement>("canvas"),
    video = q<HTMLVideoElement>("video");
  const start = q<HTMLButtonElement>("[data-open]"),
    play = q<HTMLButtonElement>("[data-play]");
  const zoomButton = q("[data-zoom]"),
    output = q("output"),
    range = q<HTMLInputElement>("input");
  let track = "final",
    yaw = 0,
    pitch = 0,
    zoom = false,
    upload = true,
    dirty = true;
  let draw: ReturnType<typeof renderer>,
    pending = 0,
    visible = true,
    frames = 0,
    since = 0;
  let time = 0,
    resume = true,
    loading = false;
  function fail() {
    q("[data-error]").hidden = false;
    start.hidden = true;
    video.pause();
  }
  function tick(now: number) {
    pending = 0;
    if (!visible || !draw || video.readyState < 2 || loading) return;
    const index = Math.min(39, Math.floor(video.currentTime * 10));
    if (
      !("requestVideoFrameCallback" in video) &&
      range.value !== String(index)
    )
      upload = true;
    if (dirty || upload) {
      draw(yaw, pitch, zoom, upload);
      canvas.dataset.yaw = yaw.toFixed(3);
      range.value = String(index);
      q("span").textContent = index + 1 + " / 40";
      dirty = upload = false;
      if (!since || now - since > 1800) {
        since = now;
        frames = 0;
      }
      frames++;
      if (now - since >= 750) {
        output.hidden = false;
        output.textContent =
          Math.round((1000 * frames) / (now - since)) + " FPS";
        since = now;
        frames = 0;
      }
    }
    if (!video.paused) schedule();
  }
  function schedule() {
    if (!pending) pending = requestAnimationFrame(tick);
  }
  function refresh() {
    dirty = true;
    schedule();
  }
  function decoded() {
    upload = true;
    schedule();
  }
  if (video.requestVideoFrameCallback) {
    const next = () => {
      decoded();
      video.requestVideoFrameCallback(next);
    };
    video.requestVideoFrameCallback(next);
  }
  video.onseeked = decoded;
  video.onloadeddata = () => {
    loading = false;
    decoded();
  };
  video.onplay = () => {
    play.textContent = play.dataset.stop!;
    schedule();
  };
  video.onpause = () => {
    play.textContent = play.dataset.start!;
    output.hidden = true;
  };
  video.onerror = fail;
  function load() {
    loading = true;
    video.onloadedmetadata = () => {
      if (time > 0) video.currentTime = time;
    };
    video.preload = "auto";
    video.src = root.dataset.url + track + ".mp4";
    video.load();
    if (resume)
      video.play().catch(() => {
        if (video.error) fail();
      });
  }
  start.onclick = () => {
    try {
      draw = renderer(canvas, video);
    } catch {
      fail();
      return;
    }
    start.hidden = true;
    q("[data-panel]").hidden = false;
    load();
  };
  root.querySelectorAll<HTMLButtonElement>("[data-track]").forEach((b) => {
    b.onclick = () => {
      if (track === b.dataset.track) return;
      track = b.dataset.track!;
      root
        .querySelectorAll("[data-track]")
        .forEach((el) => el.setAttribute("aria-pressed", String(b === el)));
      if (!draw) {
        start.click();
        return;
      }
      if (!loading) {
        time = video.currentTime;
        resume = !video.paused;
      }
      load();
    };
  });
  play.onclick = () =>
    video.paused ? void video.play().catch(fail) : video.pause();
  range.oninput = () => {
    video.pause();
    video.currentTime = (Number(range.value) + 0.25) / 10;
  };
  function turn(dx: number, dy: number) {
    yaw = (yaw + dx) % (2 * Math.PI);
    const limit = zoom ? 0.27 : 0.09;
    pitch = Math.max(-limit, Math.min(limit, pitch + dy));
    refresh();
  }
  zoomButton.onclick = () => {
    zoom = !zoom;
    zoomButton.setAttribute("aria-pressed", String(zoom));
    turn(0, 0);
  };
  root.querySelectorAll<HTMLButtonElement>("[data-angle]").forEach(
    (b) =>
      (b.onclick = () => {
        yaw = (Number(b.dataset.angle) * Math.PI) / 2;
        pitch = 0;
        refresh();
      }),
  );
  let x = 0,
    y = 0;
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    x = e.clientX;
    y = e.clientY;
  };
  canvas.onpointermove = (e) => {
    if (!canvas.hasPointerCapture(e.pointerId)) return;
    const rate = (zoom ? 1 : 2) / canvas.clientWidth;
    turn((x - e.clientX) * rate, (e.clientY - y) * rate);
    x = e.clientX;
    y = e.clientY;
  };
  canvas.onkeydown = (e) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key))
      return;
    e.preventDefault();
    turn(
      e.key === "ArrowLeft" ? -0.15 : e.key === "ArrowRight" ? 0.15 : 0,
      e.key === "ArrowUp" ? 0.05 : e.key === "ArrowDown" ? -0.05 : 0,
    );
  };
  new ResizeObserver(refresh).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) video.pause();
    else refresh();
  }).observe(canvas);
}
