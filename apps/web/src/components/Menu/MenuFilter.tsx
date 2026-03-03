type Category = 'all' | 'beverage' | 'food' | 'pastry';

interface MenuFilterProps {
  selectedCategory: Category;
  onCategoryChange: (category: Category) => void;
}

const categories: Array<{ label: string; value: Category }> = [
  { label: 'All', value: 'all' },
  { label: 'Beverages', value: 'beverage' },
  { label: 'Food', value: 'food' },
  { label: 'Pastry', value: 'pastry' },
];

export function MenuFilter({ selectedCategory, onCategoryChange }: MenuFilterProps) {
  return (
    <section className="mb-6" aria-label="Menu filters">
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => {
          const isActive = selectedCategory === category.value;

          return (
            <button
              key={category.value}
              type="button"
              onClick={() => onCategoryChange(category.value)}
              aria-pressed={isActive}
              className={[
                'rounded-full border px-4 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'border-blush bg-blush text-white'
                  : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-100',
              ].join(' ')}
            >
              {category.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
