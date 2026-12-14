export function stadiumSound() {
  let context
  let enabled = false
  let cheer
  function noise(length, level, cutoff, delay = 0) {
    const start = context.currentTime + delay
    const source = context.createBufferSource()
    source.buffer = cheer
    const gain = context.createGain()
    const low = context.createBiquadFilter()
    low.frequency.value = cutoff
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(level, start + length * 0.085)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
    source.connect(low).connect(gain).connect(context.destination)
    source.start(start)
    source.stop(start + length)
  }

  function note(hz, length, level, delay = 0) {
    const start = context.currentTime + delay
    const oscillator = context.createOscillator()
    oscillator.type = 'triangle'
    oscillator.frequency.setValueAtTime(hz, start)
    const gain = context.createGain()
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(level, start + 0.007)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start(start)
    oscillator.stop(start + length)
  }

  return {
    async toggle() {
      if (!context) {
        context = new AudioContext()
        cheer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate)
        const data = cheer.getChannelData(0)
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      }
      enabled = !enabled
      if (enabled) {
        await context.resume()
        note(659, 0.22, 0.07)
        note(988, 0.42, 0.055, 0.09)
      } else await context.suspend()
      return enabled
    },
    click() {
      if (enabled) note(740, 0.18, 0.05)
    },
    hit() {
      if (!enabled) return
      noise(0.06, 0.3, 5000)
      note(188, 0.16, 0.14)
      note(610, 0.085, 0.08)
      noise(2.35, 0.102, 1370, 0.15)
    },
  }
}
