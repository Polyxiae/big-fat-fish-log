/* ============================================================
   大肥鱼变祖器 · 氛围粒子引擎
   纯 Canvas 2D：雨幕 / 雷闪 / 雾气 / 泪滴 / 气泡 / 星屑 / 金焰 / 神光 / 冲击波
   只画角色周围与背后的氛围，不碰立绘本身。
   ============================================================ */

const TAU = Math.PI * 2
const rand = (a, b) => a + Math.random() * (b - a)
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

export function createAtmosphereEngine(canvas, options = {}) {
  const ctx = canvas.getContext('2d', { alpha: true })
  if (!ctx) return { setState() {}, triggerBurst() {}, resize() {}, destroy() {} }

  const reduced = () => Boolean(options.reducedMotion && options.reducedMotion())
  let w = 0
  let h = 0
  let dpr = 1
  let elapsed = 0
  let lastTime = 0
  let raf = 0
  let destroyed = false
  let lastBolt = 0
  let flash = 0
  let flashRgb = '255, 255, 255'

  let state = {
    value: 3,
    intensity: 0.6,
    misery: 0,
    glory: 0,
    activeIndex: 3,
    theme: 'dark',
  }

  const pool = {
    rain: [],
    mist: [],
    tear: [],
    bubble: [],
    spark: [],
    ember: [],
    splash: [],
    bolt: [],
    wave: [],
  }

  const isLight = () => state.theme === 'light'

  function resize() {
    const rect = canvas.getBoundingClientRect()
    w = Math.max(1, rect.width || window.innerWidth)
    h = Math.max(1, rect.height || window.innerHeight)
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  function center() {
    return { cx: w * 0.5, cy: h * 0.46 }
  }

  function makeRain(initial = false) {
    const depth = rand(0.35, 1)
    return {
      x: rand(-0.15 * w, 1.15 * w),
      y: initial ? rand(-h * 0.2, h * 0.9) : rand(-140, -10),
      len: rand(14, 44) * depth,
      speed: rand(680, 1280) * depth,
      alpha: rand(0.12, 0.44) * depth,
      width: rand(0.6, 1.5) * depth,
      depth,
    }
  }

  function makeMist(initial = false) {
    return {
      x: rand(-0.2 * w, 1.2 * w),
      y: initial ? rand(h * 0.35, h * 0.92) : rand(h * 0.5, h * 0.95),
      r: rand(180, 420),
      vx: rand(-16, 22),
      vy: rand(-5, 5),
      alpha: rand(0.05, 0.14),
    }
  }

  function makeTear(initial = false) {
    return {
      x: rand(0.08 * w, 0.92 * w),
      y: initial ? rand(-h * 0.1, h * 0.85) : rand(-80, -10),
      size: rand(4, 9),
      speed: rand(140, 300),
      sway: rand(0.6, 2.2),
      phase: rand(0, TAU),
      alpha: rand(0.25, 0.6),
    }
  }

  function makeBubble(initial = false) {
    return {
      x: rand(0.04 * w, 0.96 * w),
      y: initial ? rand(0, h) : rand(h * 0.72, h * 1.05),
      r: rand(3, 13),
      speed: rand(22, 72),
      sway: rand(6, 24),
      phase: rand(0, TAU),
      alpha: rand(0.16, 0.45),
    }
  }

  function makeSpark(initial = false) {
    const gold = state.activeIndex >= 4
    return {
      x: rand(0.03 * w, 0.97 * w),
      y: initial ? rand(0.05 * h, 0.95 * h) : rand(h * 0.65, h * 1.02),
      r: rand(3, 11),
      speed: rand(18, 70),
      phase: rand(0, TAU),
      twinkle: rand(2, 5.5),
      drift: rand(-14, 14),
      alpha: rand(0.35, 0.95),
      gold,
      hue: gold ? rand(38, 52) : rand(166, 188),
    }
  }

  function makeEmber(initial = false) {
    return {
      x: rand(0.1 * w, 0.9 * w),
      y: initial ? rand(0.2 * h, h) : rand(h * 0.82, h * 1.05),
      r: rand(1.2, 3.6),
      speed: rand(50, 150),
      drift: rand(-28, 28),
      phase: rand(0, TAU),
      alpha: rand(0.3, 0.9),
    }
  }

  function makeSplash(x) {
    return {
      x: clamp(x, 0, w),
      y: rand(h * 0.8, h * 0.9),
      r: 1,
      max: rand(8, 26),
      alpha: rand(0.18, 0.42),
    }
  }

  function makeBolt() {
    const startX = rand(0.12 * w, 0.88 * w)
    const endY = rand(h * 0.42, h * 0.82)
    const points = [{ x: startX, y: -20 }]
    const steps = 11
    let x = startX
    for (let i = 1; i <= steps; i++) {
      const y = (-20 + (endY + 20) * (i / steps))
      x += rand(-38, 38)
      points.push({ x, y })
    }
    return { points, life: 0.26, maxLife: 0.26, alpha: rand(0.45, 0.95) }
  }

  function syncCounts(dt) {
    const slow = reduced() ? 0.45 : 1
    const { misery, glory, activeIndex } = state
    const targets = {
      rain: Math.round(Math.pow(misery, 1.1) * 175 * slow),
      mist: Math.round(misery * 9 * slow),
      tear: Math.round(Math.pow(misery, 1.4) * (activeIndex <= 1 ? 30 : 8) * slow),
      bubble: Math.round((misery * 0.35 + (activeIndex === 2 ? 0.8 : 0) + glory * 0.32) * 42 * slow),
      spark: Math.round(Math.pow(glory, 1.05) * 100 * slow),
      ember: Math.round(Math.pow(glory, 1.9) * 78 * slow),
    }

    for (const key of Object.keys(targets)) {
      const list = pool[key]
      const target = targets[key]
      const makers = {
        rain: makeRain,
        mist: makeMist,
        tear: makeTear,
        bubble: makeBubble,
        spark: makeSpark,
        ember: makeEmber,
      }
      // 每帧缓慢补入/回收，避免切换档位时粒子突然成片出现或消失
      let budget = Math.max(1, Math.ceil(6 * dt * 60))
      while (list.length < target && budget-- > 0) list.push(makers[key](true))
      if (list.length > target) list.length = Math.max(target, list.length - Math.ceil(10 * dt * 60))
    }
  }

  function drawRays(dt) {
    const { glory, activeIndex } = state
    if (glory < 0.02) return
    const { cx, cy } = center()
    const count = activeIndex >= 5 ? 18 : activeIndex >= 4 ? 14 : 10
    const rot = elapsed * (activeIndex >= 5 ? 0.11 : 0.06)
    const light = isLight()
    ctx.save()
    ctx.globalCompositeOperation = light ? 'source-over' : 'lighter'
    ctx.translate(cx, cy - h * 0.06)
    ctx.rotate(rot)
    for (let i = 0; i < count; i++) {
      const a = (i / count) * TAU
      const spread = 0.055 + (i % 3) * 0.022
      const reach = Math.max(w, h) * (1.15 + (i % 2) * 0.25)
      const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, reach)
      const peak = (light ? 0.13 : 0.16) * glory * (i % 2 ? 0.65 : 1)
      const rgb = activeIndex >= 4 ? '255, 214, 130' : '120, 240, 230'
      grad.addColorStop(0, `rgba(${rgb}, ${peak})`)
      grad.addColorStop(0.45, `rgba(${rgb}, ${peak * 0.32})`)
      grad.addColorStop(1, `rgba(${rgb}, 0)`)
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.arc(0, 0, reach, a - spread, a + spread)
      ctx.closePath()
      ctx.fill()
    }
    ctx.restore()
    void dt
  }

  function drawMist(dt) {
    const light = isLight()
    ctx.save()
    for (const p of pool.mist) {
      p.x += p.vx * dt
      p.y += p.vy * dt
      if (p.x > w + p.r) p.x = -p.r
      if (p.x < -p.r) p.x = w + p.r
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r)
      const rgb = light ? '78, 96, 132' : '96, 126, 178'
      g.addColorStop(0, `rgba(${rgb}, ${p.alpha * state.misery})`)
      g.addColorStop(1, `rgba(${rgb}, 0)`)
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.r, 0, TAU)
      ctx.fill()
    }
    ctx.restore()
  }

  function drawRain(dt) {
    const light = isLight()
    const slant = 0.24
    ctx.save()
    ctx.lineCap = 'round'
    for (const p of pool.rain) {
      p.x += p.speed * slant * dt
      p.y += p.speed * dt
      if (p.y > h * 0.92) {
        if (Math.random() < 0.14) pool.splash.push(makeSplash(p.x))
        Object.assign(p, makeRain(false))
      }
      if (p.x > w + 80) p.x = -80
      const alpha = p.alpha * (light ? 0.72 : 1)
      const rgb = light ? '60, 88, 132' : '186, 215, 255'
      ctx.strokeStyle = `rgba(${rgb}, ${alpha})`
      ctx.lineWidth = p.width
      ctx.beginPath()
      ctx.moveTo(p.x, p.y)
      ctx.lineTo(p.x - p.len * slant, p.y - p.len)
      ctx.stroke()
    }
    ctx.restore()
  }

  function drawTears(dt) {
    const light = isLight()
    ctx.save()
    for (const p of pool.tear) {
      p.y += p.speed * dt
      p.phase += p.sway * dt
      const x = p.x + Math.sin(p.phase) * 9
      if (p.y > h * 0.95) Object.assign(p, makeTear(false))
      ctx.fillStyle = `rgba(${light ? '66, 122, 196' : '130, 190, 255'}, ${p.alpha})`
      ctx.beginPath()
      ctx.moveTo(x, p.y - p.size * 1.6)
      ctx.bezierCurveTo(x + p.size * 0.9, p.y - p.size * 0.2, x + p.size * 0.7, p.y + p.size, x, p.y + p.size)
      ctx.bezierCurveTo(x - p.size * 0.7, p.y + p.size, x - p.size * 0.9, p.y - p.size * 0.2, x, p.y - p.size * 1.6)
      ctx.fill()
      ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha * 0.75})`
      ctx.beginPath()
      ctx.arc(x - p.size * 0.22, p.y, p.size * 0.2, 0, TAU)
      ctx.fill()
    }
    ctx.restore()
  }

  function drawBubbles(dt) {
    const light = isLight()
    ctx.save()
    for (const p of pool.bubble) {
      p.y -= p.speed * dt
      p.phase += dt * 1.5
      const x = p.x + Math.sin(p.phase) * p.sway
      if (p.y < -30) Object.assign(p, makeBubble(false))
      ctx.strokeStyle = `rgba(${light ? '60, 130, 180' : '150, 220, 255'}, ${p.alpha})`
      ctx.fillStyle = `rgba(${light ? '120, 185, 225' : '130, 205, 255'}, ${p.alpha * 0.14})`
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(x, p.y, p.r, 0, TAU)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha * 0.9})`
      ctx.beginPath()
      ctx.arc(x - p.r * 0.32, p.y - p.r * 0.32, Math.max(0.8, p.r * 0.17), 0, TAU)
      ctx.fill()
    }
    ctx.restore()
  }

  function drawSparkle(x, y, r, alpha, hue) {
    ctx.save()
    ctx.translate(x, y)
    ctx.fillStyle = `hsla(${hue}, 96%, ${isLight() ? 48 : 74}%, ${alpha})`
    ctx.beginPath()
    ctx.moveTo(0, -r)
    ctx.quadraticCurveTo(r * 0.14, -r * 0.14, r, 0)
    ctx.quadraticCurveTo(r * 0.14, r * 0.14, 0, r)
    ctx.quadraticCurveTo(-r * 0.14, r * 0.14, -r, 0)
    ctx.quadraticCurveTo(-r * 0.14, -r * 0.14, 0, -r)
    ctx.fill()
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.85})`
    ctx.beginPath()
    ctx.arc(0, 0, Math.max(0.8, r * 0.15), 0, TAU)
    ctx.fill()
    ctx.restore()
  }

  function drawSparks(dt) {
    ctx.save()
    if (!isLight()) ctx.globalCompositeOperation = 'lighter'
    for (const p of pool.spark) {
      p.y -= p.speed * dt
      p.x += p.drift * dt
      p.phase += p.twinkle * dt
      if (p.y < -30) Object.assign(p, makeSpark(false))
      const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(p.phase))
      drawSparkle(p.x, p.y, p.r * (0.7 + twinkle * 0.5), p.alpha * twinkle * state.glory, p.hue)
    }
    ctx.restore()
  }

  function drawEmbers(dt) {
    ctx.save()
    if (!isLight()) ctx.globalCompositeOperation = 'lighter'
    for (const p of pool.ember) {
      p.y -= p.speed * dt
      p.phase += dt * 2
      const x = p.x + Math.sin(p.phase) * p.drift * 0.4
      if (p.y < -20) Object.assign(p, makeEmber(false))
      const alpha = p.alpha * state.glory
      const g = ctx.createRadialGradient(x, p.y, 0, x, p.y, p.r * 5)
      g.addColorStop(0, `rgba(255, 236, 175, ${alpha})`)
      g.addColorStop(0.35, `rgba(255, 174, 66, ${alpha * 0.45})`)
      g.addColorStop(1, 'rgba(255, 140, 30, 0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(x, p.y, p.r * 5, 0, TAU)
      ctx.fill()
    }
    ctx.restore()
  }

  function drawSplashes(dt) {
    ctx.save()
    const rgb = isLight() ? '70, 110, 160' : '175, 210, 255'
    for (let i = pool.splash.length - 1; i >= 0; i--) {
      const s = pool.splash[i]
      s.r += 52 * dt
      s.alpha -= dt * 0.85
      if (s.alpha <= 0 || s.r > s.max) {
        pool.splash.splice(i, 1)
        continue
      }
      ctx.strokeStyle = `rgba(${rgb}, ${s.alpha})`
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.ellipse(s.x, s.y, s.r, s.r * 0.28, 0, 0, TAU)
      ctx.stroke()
    }
    ctx.restore()
  }

  function drawBolts(dt) {
    if (state.misery > 0.42 && !reduced() && elapsed - lastBolt > rand(2.2, 5.4) * (1.4 - state.misery * 0.6)) {
      lastBolt = elapsed
      pool.bolt.push(makeBolt())
      flash = Math.max(flash, 0.2 * state.misery)
      flashRgb = '205, 226, 255'
    }
    ctx.save()
    ctx.globalCompositeOperation = isLight() ? 'source-over' : 'lighter'
    for (let i = pool.bolt.length - 1; i >= 0; i--) {
      const b = pool.bolt[i]
      b.life -= dt
      if (b.life <= 0) {
        pool.bolt.splice(i, 1)
        continue
      }
      const flicker = 0.45 + 0.55 * Math.abs(Math.sin(b.life * 62))
      const a = b.alpha * flicker * (b.life / b.maxLife)
      const pts = b.points
      for (const [width, op] of [
        [10, 0.16],
        [4, 0.42],
        [1.5, 1],
      ]) {
        ctx.strokeStyle = `rgba(${isLight() ? '95, 135, 210' : '225, 240, 255'}, ${a * op})`
        ctx.lineWidth = width
        ctx.shadowBlur = 22
        ctx.shadowColor = 'rgba(150, 200, 255, 0.9)'
        ctx.beginPath()
        ctx.moveTo(pts[0].x, pts[0].y)
        for (let j = 1; j < pts.length; j++) ctx.lineTo(pts[j].x, pts[j].y)
        ctx.stroke()
      }
    }
    ctx.restore()
  }

  function drawWaves(dt) {
    const { cx, cy } = center()
    ctx.save()
    if (!isLight()) ctx.globalCompositeOperation = 'lighter'
    for (let i = pool.wave.length - 1; i >= 0; i--) {
      const v = pool.wave[i]
      v.t += dt
      if (v.t < 0) continue
      const p = v.t / v.dur
      if (p >= 1) {
        pool.wave.splice(i, 1)
        continue
      }
      const ease = 1 - Math.pow(1 - p, 3)
      const r = Math.max(0, v.from + (v.to - v.from) * ease)
      ctx.strokeStyle = `rgba(${v.rgb}, ${(1 - p) * v.alpha})`
      ctx.lineWidth = Math.max(0.8, (1 - p) * v.width)
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, TAU)
      ctx.stroke()
      ctx.strokeStyle = `rgba(${v.rgb}, ${(1 - p) * v.alpha * 0.35})`
      ctx.lineWidth = Math.max(0.5, (1 - p) * v.width * 3)
      ctx.beginPath()
      ctx.arc(cx, cy, r * 0.96, 0, TAU)
      ctx.stroke()
    }
    ctx.restore()
  }

  function tick(now) {
    if (destroyed) return
    if (!lastTime) lastTime = now
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
    lastTime = now
    elapsed += dt

    ctx.clearRect(0, 0, w, h)
    syncCounts(dt)
    drawRays(dt)
    drawMist(dt)
    drawBubbles(dt)
    drawRain(dt)
    drawTears(dt)
    drawSplashes(dt)
    drawSparks(dt)
    drawEmbers(dt)
    drawBolts(dt)
    drawWaves(dt)

    if (flash > 0.002) {
      flash = Math.max(0, flash - dt * 2.4)
      if (options.onFlash) options.onFlash(flash, flashRgb)
    } else if (options.onFlash) {
      options.onFlash(0, flashRgb)
    }

    raf = requestAnimationFrame(tick)
  }

  function setState(next) {
    state = { ...state, ...next }
  }

  function triggerBurst(dir) {
    const up = dir >= 0
    const rgb = up ? (state.activeIndex >= 4 ? '255, 205, 110' : '105, 235, 220') : '150, 190, 255'
    pool.wave.push({
      t: 0,
      dur: up ? 0.95 : 0.75,
      from: 40,
      to: Math.max(w, h) * (up ? 0.82 : 0.62),
      alpha: up ? 0.68 : 0.38,
      width: up ? 4 : 2,
      rgb,
    })
    if (up && state.activeIndex >= 4) {
      pool.wave.push({
        t: -0.16,
        dur: 1.2,
        from: 20,
        to: Math.max(w, h) * 0.95,
        alpha: 0.42,
        width: 2,
        rgb: '255, 232, 170',
      })
    }
    flash = Math.max(flash, up ? (state.glory > 0.6 ? 0.34 : 0.16) : 0.18)
    flashRgb = up ? '255, 226, 165' : '150, 185, 245'
    // 切换瞬间补充一圈星屑 / 雨珠，强化冲击感
    const count = reduced() ? 6 : 20
    for (let i = 0; i < count; i++) {
      if (up) pool.spark.push(makeSpark(true))
      else pool.rain.push(makeRain(true))
    }
  }

  resize()
  raf = requestAnimationFrame(tick)

  return {
    setState,
    triggerBurst,
    resize,
    destroy() {
      destroyed = true
      cancelAnimationFrame(raf)
      pool.rain.length = 0
      pool.mist.length = 0
      pool.tear.length = 0
      pool.bubble.length = 0
      pool.spark.length = 0
      pool.ember.length = 0
      pool.splash.length = 0
      pool.bolt.length = 0
      pool.wave.length = 0
    },
  }
}
