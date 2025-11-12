import { useState } from 'react';
import { Database } from 'lucide-react';
import { generateSampleData } from '../../utils/sampleData';
import ConfirmationModal from './ConfirmationModal';

export default function LoadSampleData({ onLoad }) {
  const [showModal, setShowModal] = useState(false);

  const handleLoad = () => {
    generateSampleData();
    setShowModal(false);
    if (onLoad) {
      onLoad();
    }
    window.location.reload();
  };

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-xs sm:text-sm"
      >
        <Database size={16} className="sm:w-[18px] sm:h-[18px]" />
        <span className="hidden sm:inline">Load Sample Data</span>
        <span className="sm:hidden">Sample</span>
      </button>

      <ConfirmationModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={handleLoad}
        title="Load Sample Data"
        message="This will add sample staff, customers, attendance, and transaction data. Existing data will be preserved unless keys already exist."
        confirmText="Load Sample Data"
        confirmClass="bg-purple-600 hover:bg-purple-700"
      />
    </>
  );
}


