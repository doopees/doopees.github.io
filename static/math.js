document.querySelectorAll(".tex").forEach(el => {
  katex.render(el.textContent,el,{displayMode: el.dataset.mode === "block",throwOnError:false});
});
