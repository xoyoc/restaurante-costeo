interface HeaderProps {
  title: string
  action?: React.ReactNode
}

export default function Header({ title, action }: HeaderProps) {
  return (
    <header className="flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200">
      <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
      {action && <div>{action}</div>}
    </header>
  )
}
