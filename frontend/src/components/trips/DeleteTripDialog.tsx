import React from 'react';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { AlertTriangle } from 'lucide-react';
import { Trip } from '../../types';

interface DeleteTripDialogProps {
  trip: Trip | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  loading?: boolean;
}

export const DeleteTripDialog: React.FC<DeleteTripDialogProps> = ({
  trip,
  isOpen,
  onClose,
  onConfirm,
  loading,
}) => {
  if (!trip) return null;

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Delete Trip"
      description="This action cannot be undone."
      maxWidth="sm"
    >
      <div className="space-y-4">
        <div className="flex items-center gap-3 rounded-xl bg-rose-50 p-3.5 border border-rose-200/60 text-rose-800 text-sm">
          <AlertTriangle className="h-5 w-5 text-rose-600 flex-shrink-0" />
          <p>
            Are you sure you want to delete <span className="font-bold">{trip.name}</span>? All day stops, activities, and budget records will be permanently removed.
          </p>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant="danger" size="sm" onClick={onConfirm} loading={loading}>
            Delete Trip
          </Button>
        </div>
      </div>
    </Dialog>
  );
};
