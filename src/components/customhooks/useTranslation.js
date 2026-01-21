import { Languages } from '../../utility/constant';
import { useLanguage } from '../../context/LanguageContext';
const useTranslation = () => {

  const { appLanguage } = useLanguage();

  return (key) => {
    return Languages[key]?.[appLanguage] || key;
  };
};

export default useTranslation;
