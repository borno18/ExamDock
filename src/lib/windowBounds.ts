export function fitWindow(
  desired: { width: number; height: number },
  position: { x: number; y: number },
  workArea: { x: number; y: number; width: number; height: number },
) {
  const margin = 8;
  const width = Math.min(
    desired.width,
    Math.max(1, workArea.width - margin * 2),
  );
  const height = Math.min(
    desired.height,
    Math.max(1, workArea.height - margin * 2),
  );
  return {
    width,
    height,
    x: Math.max(
      workArea.x + margin,
      Math.min(position.x, workArea.x + workArea.width - width - margin),
    ),
    y: Math.max(
      workArea.y + margin,
      Math.min(position.y, workArea.y + workArea.height - height - margin),
    ),
  };
}
