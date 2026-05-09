import React from 'react';
import { format } from 'date-fns';
import { Trash2, Calendar, Edit2 } from 'lucide-react';

const NoteCard = ({ note, onDelete, onEdit }) => {
  const formattedDate = note.createdAt 
    ? format(new Date(note.createdAt), 'dd MMM yyyy') 
    : 'Unknown Date';

  return (
    <div className="premium-card">
      <div className="card-content">
        <h3 className="card-title">{note.title}</h3>
        <p className="card-description">{note.description}</p>
      </div>
      
      <div className="card-footer">
        <div className="card-date">
          <Calendar size={14} />
          <span>Created At: {formattedDate}</span>
        </div>
        
        <div className="card-actions">
          {onEdit && (
            <button 
              className="btn-action edit" 
              onClick={() => onEdit(note)}
              title="Edit Note"
            >
              <Edit2 size={16} />
              <span>Edit</span>
            </button>
          )}
          
          {onDelete && (
            <button 
              className="btn-action delete" 
              onClick={() => onDelete(note._id)}
              title="Delete Note"
            >
              <Trash2 size={16} />
              <span>Delete</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default NoteCard;
