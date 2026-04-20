export default function Loading() {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center">
      <div className="text-center animate-fade-in">
        <div className="relative mx-auto mb-6 w-12 h-12">
          <div className="w-12 h-12 border-3 border-accent/20 rounded-full" />
          <div className="absolute inset-0 w-12 h-12 border-3 border-transparent border-t-accent rounded-full animate-spin" />
        </div>
        <p className="text-text-light text-sm font-medium">Chargement...</p>
      </div>
    </div>
  );
}
