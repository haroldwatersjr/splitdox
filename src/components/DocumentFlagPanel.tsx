import React from 'react';
import { Trash2, FileText, Edit2 } from 'lucide-react';

interface DocumentBoundary {
  id: string;
  name: string;
  startPage: number;
  endPage?: number;
  type: string;
  copiesNeeded: number;
  recipients: string[];
}

interface DocumentFlagPanelProps {
  boundaries: DocumentBoundary[];
  onRemove: (id: string) => void;
  onUpdate: (id: string, updates: Partial<DocumentBoundary>) => void;
}

export function DocumentFlagPanel({
  boundaries,
  onRemove,
  onUpdate,
}: DocumentFlagPanelProps) {
  const [editingId, setEditingId] = React.useState<string | null>(null);

  const documentTypes = ['legal', 'financial', 'insurance', 'other'];
  const recipientOptions = ['attorney', 'county', 'lender', 'borrower', 'title_company'];

  return (
    <div className="bg-white rounded-lg shadow-sm border-2 border-[#C6A451] p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-[#203167] mb-1">Flagged Documents</h3>
        <p className="text-sm text-gray-700">
          {boundaries.length} {boundaries.length === 1 ? 'document' : 'documents'} marked
        </p>
      </div>

      {boundaries.length === 0 ? (
        <div className="text-center py-8 text-gray-600">
          <FileText className="w-12 h-12 mx-auto mb-3 text-[#C6A451]" />
          <p className="text-sm font-medium">No documents flagged yet</p>
          <p className="text-xs text-gray-500 mt-1">
            Click on pages to mark document boundaries
          </p>
        </div>
      ) : (
        <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
          {boundaries.map((boundary) => (
            <div
              key={boundary.id}
              className="border-2 border-[#C6A451]/30 rounded-lg p-4 hover:border-[#11A851] hover:bg-[#11A851]/5 transition"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  {editingId === boundary.id ? (
                    <input
                      type="text"
                      value={boundary.name}
                      onChange={(e) => onUpdate(boundary.id, { name: e.target.value })}
                      onBlur={() => setEditingId(null)}
                      className="w-full px-2 py-1 border-2 border-[#11A851] rounded focus:outline-none focus:ring-2 focus:ring-[#11A851]"
                      autoFocus
                    />
                  ) : (
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-[#203167]">{boundary.name}</h4>
                      <button
                        onClick={() => setEditingId(boundary.id)}
                        className="text-gray-400 hover:text-[#C6A451] transition"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                  <p className="text-sm text-gray-600 mt-1">
                    Pages {boundary.startPage}-{boundary.endPage || '?'}
                    {boundary.endPage && ` (${boundary.endPage - boundary.startPage + 1} pages)`}
                  </p>
                </div>
                <button
                  onClick={() => onRemove(boundary.id)}
                  className="text-gray-400 hover:text-red-600 transition p-1"
                  title="Remove this document flag"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Document Type
                  </label>
                  <select
                    value={boundary.type}
                    onChange={(e) => onUpdate(boundary.id, { type: e.target.value })}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#11A851]"
                  >
                    {documentTypes.map((type) => (
                      <option key={type} value={type} className="capitalize">
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Copies Needed
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={boundary.copiesNeeded}
                    onChange={(e) => onUpdate(boundary.id, { copiesNeeded: parseInt(e.target.value) || 1 })}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#11A851]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-2">
                    Recipients
                  </label>
                  <div className="space-y-1">
                    {recipientOptions.map((recipient) => (
                      <label key={recipient} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={boundary.recipients.includes(recipient)}
                          onChange={(e) => {
                            const updated = e.target.checked
                              ? [...boundary.recipients, recipient]
                              : boundary.recipients.filter(r => r !== recipient);
                            onUpdate(boundary.id, { recipients: updated });
                          }}
                          className="rounded border-gray-300 text-[#11A851] focus:ring-[#11A851]"
                        />
                        <span className="text-sm text-gray-700 capitalize">
                          {recipient.replace('_', ' ')}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
