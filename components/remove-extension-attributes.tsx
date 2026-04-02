// components/remove-extension-attributes.tsx

export function RemoveExtensionAttributes() {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `
          (function() {
            const KNOWN_ATTRS = [
              'bis_skin_checked', 'bis_register', '__processed',
              'cz-shortcut-listen', 'data-lt-installed',
              'data-new-gr-c-s-check-loaded', 'data-gr-ext-installed'
            ];

            function cleanElement(el) {
              KNOWN_ATTRS.forEach(attr => el.removeAttribute(attr));
              Array.from(el.attributes).forEach(({ name }) => {
                if (name.startsWith('__processed_') || name.startsWith('data-gr-')) {
                  el.removeAttribute(name);
                }
              });
            }

            // Clean existing DOM
            document.querySelectorAll('*').forEach(cleanElement);

            // Watch for future injections (covers late-running extensions)
            const observer = new MutationObserver((mutations) => {
              mutations.forEach(({ target, type }) => {
                if (type === 'attributes') cleanElement(target);
              });
            });

            observer.observe(document.documentElement, {
              attributes: true,
              subtree: true,
              attributeFilter: [...KNOWN_ATTRS, 'data-gr-ext-installed']
            });
          })();
        `,
      }}
    />
  );
}