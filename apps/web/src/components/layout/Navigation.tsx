import { ENTITY_TYPES } from "meta";

export function Navigation() {
  return (
    <nav className="border-b bg-white">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <h1 className="text-xl font-bold">One Piece Wiki Admin</h1>
            <div className="flex gap-4">
              {ENTITY_TYPES.slice(0, 5).map((type) => (
                <a
                  key={type.id}
                  href={`#${type.id}`}
                  className="text-sm text-slate-600 hover:text-slate-900 transition-colors"
                >
                  {type.label.fr}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
