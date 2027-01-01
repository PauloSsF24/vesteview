export function comfort(min: string, max: string) {
  const a = min.trim().replace(",", ".")
  const b = max.trim().replace(",", ".")
  const format = (s: string) => String(Number(s)).replace(".", ",") + "°C"
  if ([a,b].some(s => s && !/^-?\d{1,3}(\.\d)?$/.test(s)))
    return { invalid: true, text: "Use até três dígitos e uma casa decimal." }
  if (a && b && Number(a) > Number(b))
    return { invalid: true, text: "A mínima deve ser menor ou igual à máxima." }
  const text = a && b ? "De " + format(a) + " a " + format(b)
    : a ? "A partir de " + format(a) : b ? "Até " + format(b) : "Sem limite térmico"
  return { invalid: false, text }
}
