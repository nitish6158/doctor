// matching/Onboarding.js

import React from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
} from 'react-native';
import { MatchingStyles } from './MatchingStyles';
import { Images } from '../../../assets';
import { useTranslation } from '../../../components/customhooks';
import { FloatingBackgroundCard } from '../../../components/card';

const Onboarding = ( {props, setIsAddMatchingprogress, setAlertModalVisible,} ) => {
    const t = useTranslation();

    return (
        <FloatingBackgroundCard
            customStyles={{
                maxHeight: '85%',
                paddingVertical: '3%',
                marginTop: "auto",
            }}>
            <View style={MatchingStyles.matchingContainer}>
                <Image
                    source={Images.MatchingAdd}
                    style={MatchingStyles.matchingIcon}
                />
                <Text style={MatchingStyles.jobInfoText}>
                    {t('AddJobInformation')}
                </Text>
                <TouchableOpacity
                    onPress={() => {
                        if (props?.userData?.doctorStaff) {
                            if (props.permissions?.['matching']?.add === true) {
                                setIsAddMatchingprogress(true);
                            } else {
                                setAlertModalVisible(true);
                                return;
                            }
                        } else {
                            setIsAddMatchingprogress(true);
                        }
                    }}
                    style={MatchingStyles.tabButton}>
                    <Text style={MatchingStyles.tabText}>
                        {t('AddMatching')}
                    </Text>
                </TouchableOpacity>
            </View>
        </FloatingBackgroundCard>

    );
};

export default Onboarding;
