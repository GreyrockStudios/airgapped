export default function Projects() {
  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-dark-surface rounded-xl border border-gray-200 dark:border-dark-border p-6 shadow-card">
        <h1 className="text-2xl font-bold text-text-primary dark:text-white mb-2">Projects</h1>
        <p className="text-gray-500 dark:text-gray-400">Manage your projects and knowledge bases.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          { name: 'Customer Support', docs: 156, sessions: 89, icon: 'fa-headset', color: 'from-blue-500 to-blue-600' },
          { name: 'Product Docs', docs: 234, sessions: 45, icon: 'fa-book', color: 'from-green-500 to-green-600' },
          { name: 'Internal Wiki', docs: 512, sessions: 120, icon: 'fa-globe', color: 'from-purple-500 to-purple-600' },
        ].map((project) => (
          <div
            key={project.name}
            className="bg-white dark:bg-dark-surface rounded-xl border border-gray-200 dark:border-dark-border p-6 hover:shadow-card-hover transition-all hover:-translate-y-0.5 cursor-pointer"
          >
            <div className={`w-12 h-12 bg-gradient-to-br ${project.color} rounded-xl flex items-center justify-center text-white mb-4`}>
              <i className={`fas ${project.icon}`} />
            </div>
            <h3 className="text-lg font-semibold text-text-primary dark:text-white">{project.name}</h3>
            <div className="flex items-center gap-4 mt-3 text-sm text-gray-500 dark:text-gray-400">
              <span><i className="fas fa-file-alt mr-1" />{project.docs} docs</span>
              <span><i className="fas fa-comments mr-1" />{project.sessions} sessions</span>
            </div>
          </div>
        ))}

        <div className="bg-white dark:bg-dark-surface rounded-xl border-2 border-dashed border-gray-300 dark:border-dark-border p-6 flex flex-col items-center justify-center hover:border-primary transition-colors cursor-pointer">
          <i className="fas fa-plus text-3xl text-gray-400 dark:text-gray-500 mb-3" />
          <span className="text-sm font-medium text-gray-500 dark:text-gray-400">New Project</span>
        </div>
      </div>
    </div>
  );
}
