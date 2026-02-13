// matching/UnlockWall.js

import React from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
} from 'react-native';
import { MatchingStyles } from './MatchingStyles';
import { Images, Colors } from '../../../assets';
import { CustomButton } from '../../../components/button';
import { useTranslation } from '../../../components/customhooks';

const UnlockWall = ({
    totalMatches = 0,
    onEditProfile,
    onViewPlans,
}) => {
    const t = useTranslation();

    return (
        <View style={MatchingStyles.unlockWallContainer}>
            {/* Illustration */}
            <Image
                source={Images.makepayment}
                style={MatchingStyles.unlockImage}
                resizeMode="contain"
            />

            {/* Match Count */}
            <Text style={MatchingStyles.unlockTitle}>
                {t('YouHave')} {totalMatches} {t('MatchingClinics')}
            </Text>

            {/* Description */}
            <Text style={MatchingStyles.unlockDescription}>
                {t(
                    'ClinicsAreLookingForProfessionalsWithYourProfileUnlockNowToViewAndContactThem'
                )}
            </Text>

            {/* Unlock Button */}
            <View style={MatchingStyles.unlockButtonContainer}>
                <CustomButton
                    title={t('UnlockMatches')}
                    onPress={onViewPlans}
                />
            </View>

            {/* Edit Profile */}
            <TouchableOpacity
                onPress={onEditProfile}
                style={MatchingStyles.editProfileContainer}
            >
                <Text style={MatchingStyles.editProfileText}>
                    {t('EditJobProfile')}
                </Text>
            </TouchableOpacity>
        </View>
    );
};

export default UnlockWall;
