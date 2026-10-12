import gsap from "gsap";

/** Damped springs share one frame loop and pause when the page is hidden. */
export function installContactMotion(elements: HTMLElement[], float = false) {
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (preference.matches) return () => {};
  const bodies = elements.map((element, index) => {
    const target = element.querySelector<HTMLElement | SVGElement>("[data-contact-motion]");
    if (!target) return null;
    const body = {
      element, target, index, active: false, tx: 0, ty: 0,
      x: 0, y: 0, vx: 0, vy: 0, scale: 1, vs: 0,
      setX: gsap.quickSetter(target, "x", "px"),
      setY: gsap.quickSetter(target, "y", "px"),
      setRotation: gsap.quickSetter(target, "rotation", "deg"),
      setScale: gsap.quickSetter(target, "scale"),
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = element.getBoundingClientRect();
      body.active = true;
      body.tx = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1)) * 5;
      body.ty = Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1)) * 4;
    };
    const onFocus = () => { body.active = true; };
    const onLeave = () => { body.active = false; body.tx = 0; body.ty = 0; };
    element.addEventListener("pointermove", onMove);
    element.addEventListener("pointerleave", onLeave);
    element.addEventListener("pointercancel", onLeave);
    element.addEventListener("focus", onFocus);
    element.addEventListener("blur", onLeave);
    return { ...body, state: body, clean: () => {
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerleave", onLeave);
      element.removeEventListener("pointercancel", onLeave);
      element.removeEventListener("focus", onFocus);
      element.removeEventListener("blur", onLeave);
      gsap.set(target, { clearProps: "transform" });
    } };
  }).filter((body) => body !== null);

  let frame = 0;
  let previous = 0;
  let elapsed = 0;
  const animate = (time: number) => {
    const dt = Math.min((time - (previous || time)) / 1000, 1 / 30);
    previous = time;
    elapsed += dt;
    for (const item of bodies) {
      const body = item.state;
      const idle = float && !body.active ? Math.sin(elapsed * 0.9 + body.index * 0.65) * 3 : 0;
      const tx = body.active ? body.tx : 0;
      const ty = body.active ? body.ty : idle;
      // Substeps keep spring integration stable on slower displays.
      const step = dt / 2;
      for (let i = 0; i < 2; i++) {
        body.vx += ((tx - body.x) * 180 - body.vx * 24) * step;
        body.vy += ((ty - body.y) * 180 - body.vy * 24) * step;
        body.vs += (((body.active ? 1.035 : 1) - body.scale) * 180 - body.vs * 24) * step;
        body.x += body.vx * step;
        body.y += body.vy * step;
        body.scale += body.vs * step;
      }
      body.setX(body.x);
      body.setY(body.y);
      body.setRotation(float ? body.x * 0.2 : 0);
      body.setScale(body.scale);
    }
    frame = requestAnimationFrame(animate);
  };
  const onVisibility = () => {
    cancelAnimationFrame(frame);
    previous = 0;
    if (!document.hidden && !preference.matches) frame = requestAnimationFrame(animate);
  };
  const onPreference = () => {
    cancelAnimationFrame(frame);
    for (const body of bodies) gsap.set(body.target, { clearProps: "transform" });
    if (!preference.matches) { previous = 0; frame = requestAnimationFrame(animate); }
  };
  document.addEventListener("visibilitychange", onVisibility);
  preference.addEventListener("change", onPreference);
  frame = requestAnimationFrame(animate);
  return () => {
    cancelAnimationFrame(frame);
    document.removeEventListener("visibilitychange", onVisibility);
    preference.removeEventListener("change", onPreference);
    bodies.forEach((body) => body.clean());
  };
}
