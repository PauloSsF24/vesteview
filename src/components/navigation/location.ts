const sections:Record<string, [string,string,string]> = {
  "/closet/edit":["/closet","Meu Closet","Editar peça"],
  "/closet/new":["/closet","Meu Closet","Cadastrar peça"],
  "/outfits/new":["/outfits","Sugestões de looks","Montar look"],
  "/history/stats":["/history","Histórico","Estatísticas"],
}
export function locationFor(path:string) {
  const detail=sections[path]
  return {
    active:path==="/closet/edit"?"/closet":path==="/outfits/new"?"/outfits":path,
    parent:detail?.[0],section:detail?.[1],
    label:path==="/profile"?"Meu perfil":detail?.[2],
  }
}
