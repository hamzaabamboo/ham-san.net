export const scrolledInto = () => {
  const page = document.querySelector('.shell-main');
  return Math.max(0, -(page?.getBoundingClientRect().top ?? 0));
};
