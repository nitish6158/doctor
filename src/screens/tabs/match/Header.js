// matching/Onboarding.js

import React from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    I18nManager
} from 'react-native';
import { MatchingStyles } from './MatchingStyles';
import { Images } from '../../../assets';
import { useTranslation } from '../../../components/customhooks';


const Header = ({ props }) => {
    const t = useTranslation();

    return (

        <View style={MatchingStyles.header5}>
            <TouchableOpacity
                style={MatchingStyles.backIconContainer}
                onPress={() => {
                    props?.navigation?.goBack();
                }}>
                <Image
                    source={Images.back_Icon}
                    style={[
                        MatchingStyles.backIcon,
                        {
                            transform: [
                                {
                                    scaleX: I18nManager.isRTL ? -1 : 1,
                                },
                            ],
                        },
                    ]}
                />
            </TouchableOpacity>
            <View style={MatchingStyles.centerContainer}>
                <Text style={MatchingStyles.tabName}>{t('MyExpertise')}</Text>
            </View>
        </View>
    );
};

export default Header;
