export const pageInert = (root: HTMLElement) => {
  let quiet: HTMLElement[] = [];
  return (inert: boolean) => {
    quiet.forEach((element) => element.removeAttribute('inert'));
    quiet = [];
    if (!inert) return;
    let current: HTMLElement = root;
    while (current.parentElement && current !== document.body) {
      Array.from(current.parentElement.children).forEach((sibling) => {
        if (sibling !== current && sibling instanceof HTMLElement && !sibling.hasAttribute('inert'))
          quiet.push(sibling);
      });
      current = current.parentElement;
    }
    quiet.forEach((element) => element.setAttribute('inert', ''));
  };
};
