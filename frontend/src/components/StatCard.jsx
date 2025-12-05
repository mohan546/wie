function StatCard({ title, value, icon, gradient, trend, loading }) {
  return (
    <div className={`card ${gradient} text-white border-none hover:scale-105 transition-transform duration-300 shadow-xl`}>
      {loading ? (
        <div className="animate-pulse">
          <div className="h-8 bg-white/20 rounded mb-2"></div>
          <div className="h-4 bg-white/20 rounded w-20"></div>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-2">
            <div className="text-3xl font-bold">{value}</div>
            {icon && <div className="text-4xl opacity-80">{icon}</div>}
          </div>
          <div className="text-sm opacity-90">{title}</div>
          {trend && (
            <div className="text-xs mt-2 opacity-75 flex items-center gap-1">
              {trend.direction === 'up' ? '↑' : '↓'}
              <span>{trend.value}</span>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default StatCard;
