import { Slider as SliderPrimitive } from '@base-ui/react/slider';
import { cn } from '@/lib/utils';

/**
 * Styled range Slider built on @base-ui/react/slider primitives.
 * Supports both single-value and dual-thumb (range) mode.
 */
function Slider({
  className,
  ...props
}: SliderPrimitive.Root.Props) {
  const thumbCount = Array.isArray(props.value)
    ? props.value.length
    : Array.isArray(props.defaultValue)
      ? props.defaultValue.length
      : 1;

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      className={cn('relative flex w-full touch-none items-center', className)}
      {...props}
    >
      <SliderPrimitive.Control className="relative flex w-full items-center">
        <SliderPrimitive.Track className="bg-muted relative h-1.5 w-full grow rounded-full">
          <SliderPrimitive.Indicator className="bg-primary absolute h-full rounded-full" />
          {Array.from({ length: thumbCount }).map((_, i) => (
            <SliderPrimitive.Thumb
              key={i}
              className={cn(
                'bg-card border-primary ring-ring/50 block h-4 w-4 shrink-0 rounded-full border-2',
                'focus-visible:ring-4 focus-visible:outline-none',
                'disabled:pointer-events-none disabled:opacity-50',
                'data-dragging:ring-4',
              )}
            />
          ))}
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  );
}

export { Slider };
