type Temps = { min: number; max: number }

// Compara cada intervalo com a mesma escala semanal, inclusive abaixo de zero.
export function weeklyScale(days: Temps[]) {
  const low = Math.min(...days.map(d => d.min))
  const high = Math.max(...days.map(d => d.max))
  const span = high - low
  return days.map(({min,max}) => {
    const width = span > 0 ? Math.max(4,100 * (max-min) / span) : 4
    const center = span > 0 ? 100 * ((min+max)/2-low) / span : 50
    return { left: Math.max(0,Math.min(100-width,center-width/2))+"%", width: width+"%" }
  })
}
