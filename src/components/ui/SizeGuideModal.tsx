import gsap from 'gsap';
import { X } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { SIZE_TABLE, type SizeUnit } from '../../data/sneakers';

export type LengthUnit = 'in' | 'cm';

interface SizeGuideRow {
  label: string;
  uk: string;
  usLabel: string;
  euLabel: string;
  gridIndex: number | null;
  lengthIn: string;
  lengthCm: string;
  usSize: string;
  euSize: string;
  cmJp: string;
}

const SIZE_GUIDE_DIMENSIONS: SizeGuideRow[] = [
  {
    label: 'UK 6 (EU 40)',
    uk: 'UK 6',
    usLabel: 'US 7',
    euLabel: 'EU 40',
    gridIndex: 0,
    lengthIn: '9.6 in (24.4 cm)',
    lengthCm: '24.4 cm (9.6 in)',
    usSize: '7',
    euSize: '40',
    cmJp: '25',
  },
  {
    label: 'UK 7',
    uk: 'UK 7',
    usLabel: 'US 8',
    euLabel: 'EU 41',
    gridIndex: 1,
    lengthIn: '10 in (25.4 cm)',
    lengthCm: '25.4 cm (10 in)',
    usSize: '8',
    euSize: '41',
    cmJp: '26',
  },
  {
    label: 'UK 8',
    uk: 'UK 8',
    usLabel: 'US 9',
    euLabel: 'EU 42',
    gridIndex: 2,
    lengthIn: '10.3 in (26.2 cm)',
    lengthCm: '26.2 cm (10.3 in)',
    usSize: '9',
    euSize: '42.5',
    cmJp: '27',
  },
  {
    label: 'UK 9',
    uk: 'UK 9',
    usLabel: 'US 10',
    euLabel: 'EU 43',
    gridIndex: 3,
    lengthIn: '10.7 in (27.1 cm)',
    lengthCm: '27.1 cm (10.7 in)',
    usSize: '10',
    euSize: '44',
    cmJp: '28',
  },
  {
    label: 'UK 10',
    uk: 'UK 10',
    usLabel: 'US 11',
    euLabel: 'EU 44',
    gridIndex: 4,
    lengthIn: '11 in (27.9 cm)',
    lengthCm: '27.9 cm (11 in)',
    usSize: '11',
    euSize: '45',
    cmJp: '29',
  },
  {
    label: 'UK 11',
    uk: 'UK 11',
    usLabel: 'US 12',
    euLabel: 'EU 45',
    gridIndex: 5,
    lengthIn: '11.3 in (28.8 cm)',
    lengthCm: '28.8 cm (11.3 in)',
    usSize: '12',
    euSize: '46',
    cmJp: '30',
  },
  {
    label: 'UK 12',
    uk: 'UK 12',
    usLabel: 'US 13',
    euLabel: 'EU 47.5',
    gridIndex: null,
    lengthIn: '11.7 in (29.7 cm)',
    lengthCm: '29.7 cm (11.7 in)',
    usSize: '13',
    euSize: '47.5',
    cmJp: '31',
  },
];

export interface SizeGuideModalProps {
  isOpen: boolean;
  sneakerName: string;
  sizeUnit: SizeUnit;
  selectedSize: string;
  onSelectSize: (sizeLabel: string) => void;
  onClose: () => void;
}

export function SizeGuideModal({
  isOpen,
  sneakerName,
  sizeUnit,
  selectedSize,
  onSelectSize,
  onClose,
}: SizeGuideModalProps) {
  const [lengthUnit, setLengthUnit] = useState<LengthUnit>('in');
  const backdropRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, onClose]);

  useLayoutEffect(() => {
    if (!isOpen || !cardRef.current) return;

    const ctx = gsap.context(() => {
      if (backdropRef.current) {
        gsap.fromTo(
          backdropRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.22, ease: 'power2.out', overwrite: 'auto' }
        );
      }

      gsap.fromTo(
        cardRef.current,
        { scale: 0.96, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.25,
          ease: 'power2.out',
          overwrite: 'auto',
          clearProps: 'transform',
        }
      );
    });

    return () => ctx.revert();
  }, [isOpen]);

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      ref={backdropRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Size Guide for Shoelada ${sneakerName}`}
      data-testid="size-guide-modal"
      onClick={onClose}
      className="fixed inset-0 z-[80] bg-black/45 flex items-center justify-center p-4"
    >
      <div
        ref={cardRef}
        data-testid="size-guide-card"
        onClick={(e) => e.stopPropagation()}
        className="max-w-4xl w-[92vw] max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl p-6 md:p-8"
      >
        {/* Top Row: Heading, Active Sneaker Subtitle & Close Button */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-medium tracking-tight text-[#111111]">
              Size Guide
            </h2>
            <p
              data-testid="size-guide-sneaker-name"
              className="text-sm text-neutral-500 mt-1"
            >
              Shoelada {sneakerName}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Size Guide"
            data-testid="close-size-guide-btn"
            className="w-9 h-9 rounded-full hover:bg-neutral-100 flex items-center justify-center text-[#111111] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Sub-Row: Physical Dimensions Caption & in | cm Segmented Pill Toggle */}
        <div className="mt-6 mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-sm text-[#111111]">
            Below are product&apos;s physical dimensions
          </p>

          <div
            role="group"
            aria-label="Foot length unit"
            data-testid="size-guide-unit-toggle"
            className="bg-neutral-100 rounded-full p-0.5 flex items-center self-start sm:self-auto"
          >
            {(['in', 'cm'] as LengthUnit[]).map((unit) => {
              const isActive = lengthUnit === unit;
              return (
                <button
                  key={unit}
                  type="button"
                  onClick={() => setLengthUnit(unit)}
                  aria-pressed={isActive}
                  data-testid={`size-guide-unit-${unit}`}
                  className={`rounded-full px-5 py-1.5 text-sm transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white border border-black font-medium text-[#111111]'
                      : 'border border-transparent text-neutral-600 hover:text-[#111111]'
                  }`}
                >
                  {unit}
                </button>
              );
            })}
          </div>
        </div>

        {/* Physical Dimensions Table */}
        <div className="overflow-x-auto rounded-lg">
          <table
            data-testid="size-guide-table"
            className="w-full border-collapse border border-neutral-200/80 text-sm text-left"
          >
            <thead>
              <tr>
                <th className="py-3.5 px-4 border border-neutral-200/80 bg-white font-medium text-[#111111] whitespace-nowrap">
                  Size
                </th>
                <th className="py-3.5 px-4 border border-neutral-200/80 bg-neutral-50/70 font-medium text-[#111111] whitespace-nowrap">
                  Product Foot Length
                </th>
                <th className="py-3.5 px-4 border border-neutral-200/80 bg-white font-medium text-[#111111] whitespace-nowrap">
                  Product US Size
                </th>
                <th className="py-3.5 px-4 border border-neutral-200/80 bg-neutral-50/70 font-medium text-[#111111] whitespace-nowrap">
                  Product EU Size
                </th>
                <th className="py-3.5 px-4 border border-neutral-200/80 bg-white font-medium text-[#111111] whitespace-nowrap">
                  Product CM/JP
                </th>
              </tr>
            </thead>
            <tbody>
              {SIZE_GUIDE_DIMENSIONS.map((row) => {
                const targetSizeValue =
                  row.gridIndex !== null
                    ? SIZE_TABLE[sizeUnit][row.gridIndex]
                    : sizeUnit === 'UK'
                      ? row.uk
                      : sizeUnit === 'US'
                        ? row.usLabel
                        : row.euLabel;

                const isSelected =
                  selectedSize === row.uk ||
                  selectedSize === row.usLabel ||
                  selectedSize === row.euLabel;

                const footLengthText =
                  lengthUnit === 'in' ? row.lengthIn : row.lengthCm;

                return (
                  <tr
                    key={row.uk}
                    onClick={() => {
                      onSelectSize(targetSizeValue);
                      onClose();
                    }}
                    data-testid={`size-guide-row-${row.uk.toLowerCase().replace(/\s+/g, '-')}`}
                    aria-selected={isSelected}
                    className="group cursor-pointer text-[#111111] transition-colors"
                  >
                    <td
                      className={`py-3.5 px-4 border border-neutral-200/80 font-medium whitespace-nowrap transition-colors ${
                        isSelected
                          ? 'bg-neutral-100 group-hover:bg-neutral-100'
                          : 'bg-white group-hover:bg-neutral-100/80'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <span>{row.label}</span>
                        {isSelected && (
                          <span
                            aria-hidden="true"
                            className="w-1.5 h-1.5 rounded-full bg-[#111111]"
                          />
                        )}
                      </span>
                    </td>
                    <td
                      className={`py-3.5 px-4 border border-neutral-200/80 whitespace-nowrap transition-colors ${
                        isSelected
                          ? 'bg-neutral-100 group-hover:bg-neutral-100'
                          : 'bg-neutral-50/70 group-hover:bg-neutral-100/80'
                      }`}
                    >
                      {footLengthText}
                    </td>
                    <td
                      className={`py-3.5 px-4 border border-neutral-200/80 whitespace-nowrap transition-colors ${
                        isSelected
                          ? 'bg-neutral-100 group-hover:bg-neutral-100'
                          : 'bg-white group-hover:bg-neutral-100/80'
                      }`}
                    >
                      {row.usSize}
                    </td>
                    <td
                      className={`py-3.5 px-4 border border-neutral-200/80 whitespace-nowrap transition-colors ${
                        isSelected
                          ? 'bg-neutral-100 group-hover:bg-neutral-100'
                          : 'bg-neutral-50/70 group-hover:bg-neutral-100/80'
                      }`}
                    >
                      {row.euSize}
                    </td>
                    <td
                      className={`py-3.5 px-4 border border-neutral-200/80 whitespace-nowrap transition-colors ${
                        isSelected
                          ? 'bg-neutral-100 group-hover:bg-neutral-100'
                          : 'bg-white group-hover:bg-neutral-100/80'
                      }`}
                    >
                      {row.cmJp}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>,
    document.body
  );
}
