import Image from "next/image";
import clsx from "clsx";
import type { ReactNode } from "react";

/* 프로젝트 모달(MDX)용 블록.
 * 장식(카드·칩·색 태그)은 쓰지 않고, 얇은 선과 글만으로 구조를 보여 준다.
 * 사이트의 '걸어온 길' 타임라인과 같은 시각 언어를 쓴다. */

interface OverviewProps {
  period: string;
  role: string;
  team?: string;
  stack: string[];
}

/** 기간·역할·팀·기술을 한눈에. 표처럼 줄만 맞춘다. */
export function Overview({ period, role, team, stack }: OverviewProps) {
  const rows = [
    ["기간", period],
    ["역할", role],
    ...(team ? [["팀", team]] : []),
    ["기술", stack.join(", ")],
  ];
  return (
    <dl className="mb-10 grid grid-cols-[3.5rem_1fr] gap-x-4 gap-y-1.5 border-y border-gray-200 py-4 text-sm leading-6">
      {rows.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="text-gray-500">{k}</dt>
          <dd className="text-gray-900">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

interface FlowStep {
  title: string;
  desc?: string;
}

/** 한 방향으로 이어지는 흐름. 얇은 선 위에 점을 찍는 타임라인 형태. */
export function Flow({
  steps,
  caption,
}: {
  steps: FlowStep[];
  caption?: ReactNode;
}) {
  return (
    <figure className="mb-10">
      <ol className="relative grid gap-4 border-l border-gray-300 pl-5 sm:auto-cols-fr sm:grid-flow-col sm:gap-3 sm:border-l-0 sm:border-t sm:pl-0 sm:pt-5">
        {steps.map((s) => (
          <li key={s.title} className="relative">
            <span
              aria-hidden
              className="absolute -left-[25px] top-[7px] h-2 w-2 rounded-full bg-gray-900 sm:-top-[25px] sm:left-0"
            />
            <p className="text-sm font-semibold text-gray-900 break-keep">
              {s.title}
            </p>
            {s.desc && (
              <p className="mt-0.5 text-xs leading-5 text-gray-600 break-keep">
                {s.desc}
              </p>
            )}
          </li>
        ))}
      </ol>
      {caption && (
        <figcaption className="mt-4 text-sm leading-6 text-gray-600">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

interface CompareSide {
  title: string;
  items: string[];
}

/** 예전 → 바꾼 뒤를 두 열로. 색 대신 가운데 선 하나로 나눈다. */
export function Compare({
  before,
  after,
}: {
  before: CompareSide;
  after: CompareSide;
}) {
  const col = (side: CompareSide, muted: boolean) => (
    <div>
      <p
        className={clsx(
          "mb-2 text-sm font-semibold",
          muted ? "text-gray-500" : "text-gray-900",
        )}
      >
        {side.title}
      </p>
      <ul
        className={clsx(
          "list-disc space-y-1 pl-4 text-sm leading-6 marker:text-gray-400",
          muted ? "text-gray-500" : "text-gray-800",
        )}
      >
        {side.items.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  );
  return (
    <div className="mb-10 grid gap-6 sm:grid-cols-2 sm:gap-0 sm:divide-x sm:divide-gray-200 [&>*]:sm:px-5 [&>*:first-child]:sm:pl-0">
      {col(before, true)}
      {col(after, false)}
    </div>
  );
}

/** 캡션이 붙는 이미지. 원본 비율을 지키도록 width/height를 받는다. */
export function Figure({
  src,
  alt,
  width,
  height,
  caption,
  className,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: ReactNode;
  className?: string;
}) {
  return (
    <figure className="mb-10">
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes="(min-width: 768px) 720px, 100vw"
        className={clsx("h-auto w-full rounded-lg", className)}
        unoptimized={src.endsWith(".gif")}
      />
      {caption && (
        <figcaption className="mt-2 text-xs leading-5 text-gray-600">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

interface Slice {
  label: string;
  p: number;
}

/** 확률 룰렛 도식: 1%처럼 좁은 칸은 최소 각도를 먼저 보장하고 나머지를 비율대로 나눈다. */
export function RouletteSketch({
  slices,
  minDeg = 14,
}: {
  slices: Slice[];
  minDeg?: number;
}) {
  const small = slices.filter((s) => s.p * 360 < minDeg);
  const reserved = small.length * minDeg;
  const restP = slices
    .filter((s) => s.p * 360 >= minDeg)
    .reduce((a, s) => a + s.p, 0);
  const degs = slices.map((s) =>
    s.p * 360 < minDeg ? minDeg : (s.p / restP) * (360 - reserved),
  );
  const colors = ["#111827", "#4B5563", "#9CA3AF", "#D1D5DB", "#D94B2A"];
  const R = 80;
  const C = 90;
  const starts = degs.map(
    (_, i) => -90 + degs.slice(0, i).reduce((a, b) => a + b, 0),
  );
  const paths = degs.map((d, i) => {
    const start = starts[i];
    const a0 = (start * Math.PI) / 180;
    const a1 = ((start + d) * Math.PI) / 180;
    const mid = ((start + d / 2) * Math.PI) / 180;
    const large = d > 180 ? 1 : 0;
    return {
      d: `M${C},${C} L${C + R * Math.cos(a0)},${C + R * Math.sin(a0)} A${R},${R} 0 ${large} 1 ${C + R * Math.cos(a1)},${C + R * Math.sin(a1)} Z`,
      lx: C + (R + 16) * Math.cos(mid),
      ly: C + (R + 16) * Math.sin(mid),
      color: slices[i].p * 360 < minDeg ? colors[4] : colors[i % 4],
      label: slices[i].label,
    };
  });
  return (
    <svg
      viewBox="-30 -20 240 220"
      className="h-auto w-full max-w-[200px]"
      role="img"
      aria-label="확률별 룰렛 칸 도식"
    >
      {paths.map((p) => (
        <path key={p.label} d={p.d} fill={p.color} stroke="white" strokeWidth="1.5" />
      ))}
      {paths.map((p) => (
        <text
          key={`t-${p.label}`}
          x={p.lx}
          y={p.ly}
          fontSize="10"
          textAnchor="middle"
          dominantBaseline="middle"
          fill="#374151"
        >
          {p.label}
        </text>
      ))}
    </svg>
  );
}

/** 왼쪽 도식 + 오른쪽 설명. */
export function SideBySide({
  visual,
  children,
}: {
  visual: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="mb-10 grid items-center gap-5 sm:grid-cols-[200px_1fr]">
      <div className="flex justify-center">{visual}</div>
      <div className="text-[15px] leading-7 text-gray-800 [&_p]:mb-2 [&_p:last-child]:mb-0">
        {children}
      </div>
    </div>
  );
}
