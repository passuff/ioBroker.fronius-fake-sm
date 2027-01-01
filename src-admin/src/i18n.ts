import de from './i18n/de.json';
import en from './i18n/en.json';
import es from './i18n/es.json';
import fr from './i18n/fr.json';
import it from './i18n/it.json';
import nl from './i18n/nl.json';
import pl from './i18n/pl.json';
import pt from './i18n/pt.json';
import ru from './i18n/ru.json';
import uk from './i18n/uk.json';
import zh from './i18n/zh-cn.json';

const catalogs: Record<string, Record<string, string>> = { de, en, es, fr, it, nl, pl, pt, ru, uk, zh };

export function tr(lang: string | undefined, key: string, ...args: Array<string | number>): string {
    const cat = catalogs[String(lang || 'en').slice(0, 2)] || catalogs.en;
    let s = cat[key] || catalogs.en[key] || key;
    for (const a of args) {
        s = s.replace('%s', String(a));
    }
    return s;
}
