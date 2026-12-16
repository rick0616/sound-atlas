import { useParams } from 'react-router-dom';
import { getLanguage } from '../core/registry';

export function useLang() {
  const { lang } = useParams();
  return getLanguage(lang);
}
