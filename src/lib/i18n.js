// Texts live in _locales. Chrome picks the language: Italian if the browser is in
// Italian, English otherwise.

export const t = (key, ...subs) => chrome.i18n.getMessage(key, subs.map(String));

/** Picks the "_one" or "_other" text; $1 is the formatted number. */
export const tn = (key, n, ...subs) => t(`${key}_${n === 1 ? 'one' : 'other'}`, n.toLocaleString(t('locale'), { useGrouping: 'always' }), ...subs);

export const categoryLabel = (id) => t(`cat_${id}`);
