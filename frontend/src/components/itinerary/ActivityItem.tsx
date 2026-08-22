import React from 'react';
import { Clock, Trash2, Navigation, ChevronUp, ChevronDown } from 'lucide-react';
import { ItineraryActivity } from '../../types';
import { formatCurrency, getCategoryBadge } from '../../lib/utils';

interface ActivityItemProps {
  activity: ItineraryActivity;
  onDelete: (id: string) => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
}

export const ActivityItem: React.FC<ActivityItemProps> = ({
  activity,
  onDelete,
  onMoveUp,
  onMoveDown,
  canMoveUp,
  canMoveDown,
}) => {
  const title = activity.customTitle || activity.activity?.name || 'Custom Activity';
  const category = activity.activity?.category || 'Sightseeing';
  const cost =
    activity.customCost !== null && activity.customCost !== undefined
      ? activity.customCost
      : activity.activity?.estimatedCost || 0;
  const badgeStyle = getCategoryBadge(category);

  return (
    <div className="group relative flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-sm transition-all hover:border-slate-300 hover:shadow">
      {/* Reorder Buttons */}
      <div className="flex flex-col gap-0.5 text-slate-400">
        {onMoveUp && (
          <button
            onClick={onMoveUp}
            disabled={!canMoveUp}
            className="hover:text-slate-700 disabled:opacity-20 p-0.5 rounded transition-colors"
            title="Move up"
          >
            <ChevronUp className="h-3.5 w-3.5" />
          </button>
        )}
        {onMoveDown && (
          <button
            onClick={onMoveDown}
            disabled={!canMoveDown}
            className="hover:text-slate-700 disabled:opacity-20 p-0.5 rounded transition-colors"
            title="Move down"
          >
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Activity Image */}
      {activity.activity?.image && (
        <img
          src={activity.activity.image}
          alt={title}
          className="h-14 w-14 rounded-xl object-cover flex-shrink-0 shadow-sm"
        />
      )}

      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-1">
          <span
            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${badgeStyle.bg} ${badgeStyle.text} ${badgeStyle.border}`}
          >
            {category}
          </span>
          {activity.startTime && (
            <span className="flex items-center gap-1 text-xs font-semibold text-slate-500">
              <Clock className="h-3 w-3 text-slate-400" />
              {activity.startTime} {activity.endTime ? `- ${activity.endTime}` : ''}
            </span>
          )}
          {activity.transportMode && (
            <span className="flex items-center gap-1 text-[11px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
              <Navigation className="h-2.5 w-2.5 text-slate-400" />
              {activity.transportMode}
            </span>
          )}
        </div>

        <h4 className="text-sm font-bold text-slate-900 truncate">{title}</h4>

        {activity.notes && (
          <p className="text-xs text-slate-500 truncate mt-0.5">{activity.notes}</p>
        )}
      </div>

      {/* Cost & Delete Action */}
      <div className="flex items-center gap-3">
        <div className="text-right">
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
            {formatCurrency(cost)}
          </span>
        </div>

        <button
          onClick={() => onDelete(activity.id)}
          className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg transition-colors opacity-80 group-hover:opacity-100"
          title="Remove activity"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
