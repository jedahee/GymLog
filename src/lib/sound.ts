let audioContext: AudioContext | null = null

export function playRestDoneSound(): void {
  try {
    const AudioCtor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtor) return
    audioContext ??= new AudioCtor()
    const context = audioContext
    if (context.state === 'suspended') {
      void context.resume()
    }
    const now = context.currentTime
    const gain = context.createGain()
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5)
    gain.connect(context.destination)

    const first = context.createOscillator()
    first.type = 'sine'
    first.frequency.setValueAtTime(880, now)
    first.connect(gain)
    first.start(now)
    first.stop(now + 0.22)

    const second = context.createOscillator()
    second.type = 'sine'
    second.frequency.setValueAtTime(1174.66, now + 0.24)
    second.connect(gain)
    second.start(now + 0.24)
    second.stop(now + 0.52)
  } catch {
    // Sound is a nice-to-have; never break the workout because of it.
  }
}

export function vibrate(pattern: number | number[] = [160, 80, 160]): void {
  try {
    if ('vibrate' in navigator) navigator.vibrate(pattern)
  } catch {
    // Ignore unsupported vibration APIs.
  }
}
