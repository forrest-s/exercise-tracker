import { useEffect, useState } from 'react'

// 0 is no timer
export const restTimes = [0, 30, 60, 90, 120, 180, 300]

let audio

// browsers only allow sound after a tap, so this has to be called from one
export function prepareSound() {
  audio ??= new AudioContext()
  audio.resume()
}

function alertUser() {
  navigator.vibrate?.([200, 100, 200])
  if (!audio) return
  for (const delay of [0, .25]) {
    const beep = audio.createOscillator()
    const volume = audio.createGain()
    const start = audio.currentTime + delay
    beep.frequency.value = 880
    volume.gain.setValueAtTime(.3, start)
    volume.gain.exponentialRampToValueAtTime(.001, start + .2)
    beep.connect(volume).connect(audio.destination)
    beep.start(start)
    beep.stop(start + .2)
  }
}

// keeps the screen on until released. Not every browser can, or allows it when the battery is low
function keepScreenOn() {
  const lock = navigator.wakeLock?.request('screen').catch(() => null)
  return () => lock?.then(each => each?.release())
}

// how long the user wants to rest, and an alert when that is over. since is when the last set was written down
export function useRest(since) {
  const [restTime, setRestTime] = useState(() => Number(localStorage.getItem('rest-time')) || 0)

  useEffect(() => {
    const left = since + restTime * 1000 - Date.now()
    if (!since || !restTime || left <= 0) return
    const letScreenOff = keepScreenOn()
    const timer = setTimeout(() => { alertUser(); letScreenOff() }, left)
    return () => { clearTimeout(timer); letScreenOff() }
  }, [since, restTime])

  function changeRestTime(next) {
    localStorage.setItem('rest-time', next)
    setRestTime(next)
  }
  return [restTime, changeRestTime]
}
