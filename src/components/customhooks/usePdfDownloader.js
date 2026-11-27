import { useState } from 'react';
import { Alert } from 'react-native';
import RNFS from 'react-native-fs';
import FileViewer from 'react-native-file-viewer';
import Share from 'react-native-share';
import useTranslation from './useTranslation';

export const usePdfDownloader = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const t=useTranslation();

    const downloadFile = async (pdfUrl) => {
        console.log(pdfUrl)
        setLoading(true);
        setError(null);
        setSuccess(null);
        
        try {
            const fileName = pdfUrl.split('/').pop();
            const path = `${RNFS.DocumentDirectoryPath}/${fileName}`;
            
            const response = await RNFS.downloadFile({
                fromUrl: pdfUrl,
                toFile: path,
            }).promise;

            if (response.statusCode === 200) {
                setSuccess(t('PDFDownloaded'));
                Alert.alert(t('Success'), t('PDFDownloaded'));
                
                Share.open({
                    url: `file://${path}`,
                    type: 'application/pdf',
                }).catch(async () => {
                    await FileViewer.open(path, {
                        showOpenWithDialog: true,
                    });
                });
            } else {
                setError(t('PDFDownloadFailed'));
                Alert.alert(t('Error'), t('PDFDownloadFailed'));
            }
        } catch (err) {
            setError(err.message);
            Alert.alert(t('Error'), t('SomethingWentWrong') + err.message);
        } finally {
            setLoading(false);
        }
    };

    return { downloadFile, loading, error, success };
};
