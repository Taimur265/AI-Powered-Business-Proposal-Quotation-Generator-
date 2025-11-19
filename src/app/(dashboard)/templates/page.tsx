import Link from 'next/link'
import { DocumentTextIcon, PlusIcon } from '@heroicons/react/24/outline'

const templateCategories = [
  {
    name: 'By Industry',
    templates: [
      'Technology/Software',
      'Marketing Agency',
      'Consulting',
      'E-commerce',
      'Healthcare',
      'Education',
      'Real Estate',
      'Restaurant/Food',
    ],
  },
  {
    name: 'By Project Type',
    templates: [
      'Website Development',
      'Mobile App',
      'Branding/Design',
      'Marketing Campaign',
      'SEO Services',
      'Content Writing',
      'Video Production',
      'Consulting',
    ],
  },
]

export default function TemplatesPage() {
  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="page-header">Templates</h1>
          <p className="mt-2 text-sm text-gray-600">
            Pre-built templates to speed up your workflow
          </p>
        </div>
        <button className="btn btn-primary">
          <PlusIcon className="h-5 w-5 mr-2" />
          Create Template
        </button>
      </div>

      {templateCategories.map((category) => (
        <div key={category.name} className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">{category.name}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {category.templates.map((template) => (
              <div
                key={template}
                className="card hover:shadow-lg transition-shadow cursor-pointer border-2 border-transparent hover:border-primary-200"
              >
                <div className="flex items-center mb-3">
                  <DocumentTextIcon className="h-8 w-8 text-primary-500" />
                </div>
                <h3 className="font-medium text-gray-900">{template}</h3>
                <p className="text-xs text-gray-500 mt-1">
                  Proposal template
                </p>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* My Templates */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">My Templates</h2>
        <div className="card text-center py-12">
          <DocumentTextIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 mb-4">No custom templates yet</p>
          <button className="btn btn-secondary">
            Save your first template
          </button>
        </div>
      </div>
    </div>
  )
}
