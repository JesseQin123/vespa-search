import React from 'react';
import { Collection } from '../../types';
import { CollectionCard } from './CollectionCard';

interface CollectionGridViewProps {
  collections: Collection[];
  onCollectionClick: (collection: Collection) => void;
}

export const CollectionGridView: React.FC<CollectionGridViewProps> = ({
  collections,
  onCollectionClick,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
      {collections.map((col) => (
        <CollectionCard
          key={col.id}
          collection={col}
          onClick={() => onCollectionClick(col)}
        />
      ))}
    </div>
  );
};
