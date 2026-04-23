import RecetaEditar from './RecetaEditar'

// Next.js 16: params es una Promise — se debe awaitar en Server Components
export default async function EditarRecetaPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <RecetaEditar id={id} />
}
