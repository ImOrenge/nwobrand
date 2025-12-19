'use client';

import { useEffect, useRef, useState } from 'react';

export default function ContextBlock() {
  const containerRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const [isLocked, setIsLocked] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;

      const container = containerRef.current;
      const paragraphs = container.querySelectorAll('[data-scroll-item]');
      const containerRect = container.getBoundingClientRect();
      const containerCenter = containerRect.top + containerRect.height / 2;

      paragraphs.forEach((p) => {
        const rect = p.getBoundingClientRect();
        const elementCenter = rect.top + rect.height / 2;
        const distance = Math.abs(containerCenter - elementCenter);
        const maxDistance = containerRect.height / 2;

        const opacity = Math.max(0.15, 1 - (distance / maxDistance) * 1.5);
        (p as HTMLElement).style.opacity = opacity.toString();
      });
    };

    const handleWheel = (e: WheelEvent) => {
      if (!containerRef.current || !sectionRef.current) return;

      const container = containerRef.current;
      const section = sectionRef.current;
      const sectionRect = section.getBoundingClientRect();

      const isInView =
        sectionRect.top <= 0 && sectionRect.bottom >= window.innerHeight;

      if (isInView) {
        const scrollTop = container.scrollTop;
        const scrollHeight = container.scrollHeight;
        const clientHeight = container.clientHeight;
        const atTop = scrollTop === 0;
        const atBottom = Math.abs(scrollHeight - clientHeight - scrollTop) < 1;

        if (e.deltaY > 0) {
          if (!atBottom) {
            e.preventDefault();
            container.scrollTop += e.deltaY;
            setIsLocked(true);
          } else {
            setIsLocked(false);
          }
        } else if (e.deltaY < 0) {
          if (!atTop) {
            e.preventDefault();
            container.scrollTop += e.deltaY;
            setIsLocked(true);
          } else {
            setIsLocked(false);
          }
        }
      } else {
        setIsLocked(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('wheel', handleWheel, { passive: false });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('wheel', handleWheel);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="min-h-screen py-12 px-6 border-b border-grid-line bg-sub-layer/30 snap-start snap-always flex items-center"
    >
      <div
        ref={containerRef}
        className="h-[80vh] w-full overflow-y-scroll scrollbar-hide relative"
        onScroll={() => {
          if (!containerRef.current) return;
          const container = containerRef.current;
          const paragraphs = container.querySelectorAll('[data-scroll-item]');
          const containerRect = container.getBoundingClientRect();
          const containerCenter = containerRect.top + containerRect.height / 2;

          paragraphs.forEach((p) => {
            const rect = p.getBoundingClientRect();
            const elementCenter = rect.top + rect.height / 2;
            const distance = Math.abs(containerCenter - elementCenter);
            const maxDistance = containerRect.height / 2;

            const opacity = Math.max(0.15, 1 - (distance / maxDistance) * 1.5);
            (p as HTMLElement).style.opacity = opacity.toString();
          });
        }}
      >
        <div className="max-w-3xl mx-auto text-center space-y-32 py-[40vh]">
          {/* 우리는 로그를 쓴다 */}
          <div className="space-y-8" data-scroll-item>
            <h3 className="text-2xl font-bold text-accent">우리는 로그를 쓴다</h3>
            <p className="text-foreground/90 leading-relaxed text-lg">
              설명이 아니라 기록을 남기기 위해
            </p>
          </div>

          <div className="space-y-6" data-scroll-item>
            <p className="text-foreground/80 leading-relaxed text-lg">
              이 공간의 글들은<br />
              이해를 돕기 위해 작성되지 않았다.
            </p>
          </div>

          <div className="space-y-6" data-scroll-item>
            <p className="text-foreground/80 leading-relaxed text-lg">
              설득을 목표로 하지 않고,<br />
              정답을 제시하지 않으며,<br />
              행동을 요구하지도 않는다.
            </p>
          </div>

          <div className="space-y-6" data-scroll-item>
            <p className="text-foreground/80 leading-relaxed text-lg">
              여기에 남는 것은<br />
              공개 채널을 통과하지 못한 맥락,<br />
              설명되기에는 위험하고<br />
              요약되기에는 너무 많은 구조의 잔여물이다.
            </p>
          </div>

          {/* 공개 콘텐츠는 언제나 정리된다 */}
          <div className="space-y-8 pt-16" data-scroll-item>
            <h3 className="text-2xl font-bold text-accent">
              공개 콘텐츠는 언제나 정리된다
            </h3>
          </div>

          <div className="space-y-6" data-scroll-item>
            <p className="text-foreground/80 leading-relaxed text-lg">
              카드뉴스, 기사, 영상, 요약본.<br />
              모든 공개 콘텐츠는<br />
              전달되기 위해 단순화된다.
            </p>
          </div>

          <div className="space-y-6" data-scroll-item>
            <p className="text-foreground/80 leading-relaxed text-lg">
              원인과 결과는 연결되고,<br />
              불편한 중간 단계는 삭제되며,<br />
              "왜 말해지지 않았는가"는 남지 않는다.
            </p>
          </div>

          <div className="space-y-6" data-scroll-item>
            <p className="text-foreground/80 leading-relaxed text-lg">
              그 결과<br />
              이해는 쉬워지지만<br />
              구조는 보이지 않게 된다.
            </p>
          </div>

          {/* 로그는 정리되지 않는다 */}
          <div className="space-y-8 pt-16" data-scroll-item>
            <h3 className="text-2xl font-bold text-accent">
              로그는 정리되지 않는다
            </h3>
          </div>

          <div className="space-y-6" data-scroll-item>
            <p className="text-foreground/80 leading-relaxed text-lg">
              이곳의 기록은<br />
              정리되지 않은 상태로 남는다.
            </p>
          </div>

          <div className="space-y-6" data-scroll-item>
            <p className="text-foreground/80 leading-relaxed text-lg">
              맥락은 일부러 단절되고,<br />
              결론은 의도적으로 회피되며,<br />
              문장은 완결되지 않은 채 멈춘다.
            </p>
          </div>

          <div className="space-y-6" data-scroll-item>
            <p className="text-foreground/80 leading-relaxed text-lg">
              왜냐하면<br />
              이 기록의 목적은<br />
              설명 실패를 숨기는 것이 아니라<br />
              설명 실패 자체를 보존하는 것이기 때문이다.
            </p>
          </div>

          {/* 이 로그는 누구를 위한 것이 아니다 */}
          <div className="space-y-8 pt-16" data-scroll-item>
            <h3 className="text-2xl font-bold text-accent">
              이 로그는 누구를 위한 것이 아니다
            </h3>
          </div>

          <div className="space-y-6" data-scroll-item>
            <p className="text-foreground/80 leading-relaxed text-lg">
              초보자를 고려하지 않는다.<br />
              반대자를 설득하지 않는다.<br />
              의심을 처음 접한 사람을 안내하지 않는다.
            </p>
          </div>

          <div className="space-y-6" data-scroll-item>
            <p className="text-foreground/80 leading-relaxed text-lg">
              이미 "이상하다"는 감각을<br />
              한 번이라도 느껴본 사람,<br />
              뉴스와 설명 사이에<br />
              항상 무언가 빠져 있다는 걸 알아차린 사람.
            </p>
          </div>

          <div className="space-y-6" data-scroll-item>
            <p className="text-foreground/80 leading-relaxed text-lg">
              이 로그는<br />
              그들에게만 남겨진다.
            </p>
          </div>

          {/* 우리는 답을 제공하지 않는다 */}
          <div className="space-y-8 pt-16" data-scroll-item>
            <h3 className="text-2xl font-bold text-accent">
              우리는 답을 제공하지 않는다
            </h3>
          </div>

          <div className="space-y-6" data-scroll-item>
            <p className="text-foreground/80 leading-relaxed text-lg">
              여기에는<br />
              해결책이 없고,<br />
              요약된 진실도 없으며,<br />
              "그래서 무엇을 해야 하는가"라는 문장도 없다.
            </p>
          </div>

          <div className="space-y-6" data-scroll-item>
            <p className="text-foreground/80 leading-relaxed text-lg">
              다만 반복되는 구조,<br />
              말해지지 않는 지점,<br />
              계속해서 삭제되는 맥락을<br />
              관측자로서 기록할 뿐이다.
            </p>
          </div>

          {/* 모든 로그는 공개된다 */}
          <div className="space-y-8 pt-16" data-scroll-item>
            <h3 className="text-2xl font-bold text-accent">
              모든 로그는 공개된다
            </h3>
          </div>

          <div className="space-y-6" data-scroll-item>
            <p className="text-foreground/80 leading-relaxed text-lg">
              이 아카이브의 모든 기록은<br />
              누구나 열람할 수 있다.
            </p>
          </div>

          <div className="space-y-6" data-scroll-item>
            <p className="text-foreground/80 leading-relaxed text-lg">
              우리는 읽을 자격을 구분하지 않고,<br />
              접근을 위해 비용을 요구하지 않는다.
            </p>
          </div>

          <div className="space-y-6" data-scroll-item>
            <p className="text-foreground/80 leading-relaxed text-lg">
              다만 기록은 비용 없이 유지되지 않는다.<br />
              후원은 잠금을 여는 열쇠가 아니라,<br />
              이 구조가 계속 존재하게 만드는 선택이다.
            </p>
          </div>

          {/* 마지막 기록 */}
          <div className="space-y-8 pt-16" data-scroll-item>
            <h3 className="text-2xl font-bold text-accent">마지막 기록</h3>
          </div>

          <div className="space-y-6" data-scroll-item>
            <p className="text-foreground/80 leading-relaxed text-lg">
              이 로그는<br />
              당신을 설득하지 않는다.
            </p>
          </div>

          <div className="space-y-6" data-scroll-item>
            <p className="text-foreground/80 leading-relaxed text-lg">
              다만<br />
              이미 느끼고 있던 불편함이<br />
              혼자가 아니었음을<br />
              확인시켜줄 뿐이다.
            </p>
          </div>

          <div className="space-y-6" data-scroll-item>
            <p className="text-foreground/80 leading-relaxed text-lg">
              그리고 그 이후의 판단은<br />
              여기서 종료된다.
            </p>
          </div>
        </div>
      </div>

      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </section>
  );
}
