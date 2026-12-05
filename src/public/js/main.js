console.log("Basic frontend javascript file");

// 3D egilish: data-tilt bor kartalar sichqonchaga qarab biroz buriladi
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;

  document.querySelectorAll("[data-tilt]").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      const rotateX = (-y / 300) * 10; // -10° ... 10°
      const rotateY = (x / 300) * 10;
      card.style.transform = `perspective(1500px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "perspective(1500px) rotateX(0deg) rotateY(0deg)";
    });
  });
})();
