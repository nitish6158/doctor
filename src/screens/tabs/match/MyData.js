// matching/MyData.js

import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Image,
} from 'react-native';
import { MatchingStyles } from './MatchingStyles';
import { Images } from '../../../assets';
import { FloatingBackgroundCard } from '../../../components/card';
import moment from 'moment';
import { useTranslation } from '../../../components/customhooks';

const MyData = ({
    getJobData,
    onEditProfile,
}) => {
    const t = useTranslation();

    if (!getJobData) return null;

    const {
        specialization,
        city,
        startDate,
        endDate,
        availability,
    } = getJobData;

    return (
        <FloatingBackgroundCard customStyles={MatchingStyles.myDataCard}>
            {/* Header */}
            <View style={MatchingStyles.myDataHeader}>
                <Text style={MatchingStyles.myDataTitle}>
                    {t('MyJobProfile')}
                </Text>

                <TouchableOpacity onPress={onEditProfile}>
                    <Image
                        source={Images.edit}
                        style={MatchingStyles.editIcon}
                    />
                </TouchableOpacity>
            </View>

            {/* Specialization */}
            <View style={MatchingStyles.myDataRow}>
                <Text style={MatchingStyles.myDataLabel}>
                    {t('Specialization')}
                </Text>
                <Text style={MatchingStyles.myDataValue}>
                    {specialization || '-'}
                </Text>
            </View>

            {/* City */}
            <View style={MatchingStyles.myDataRow}>
                <Text style={MatchingStyles.myDataLabel}>
                    {t('City')}
                </Text>
                <Text style={MatchingStyles.myDataValue}>
                    {city?.name || city || '-'}
                </Text>
            </View>

            {/* Date Range */}
            <View style={MatchingStyles.myDataRow}>
                <Text style={MatchingStyles.myDataLabel}>
                    {t('DateRange')}
                </Text>
                <Text style={MatchingStyles.myDataValue}>
                    {startDate
                        ? `${moment(startDate).format('DD MMM YYYY')} - ${moment(endDate).format('DD MMM YYYY')}`
                        : '-'}
                </Text>
            </View>

            {/* Availability */}
            <View style={MatchingStyles.myDataRow}>
                <Text style={MatchingStyles.myDataLabel}>
                    {t('Availability')}
                </Text>
                <Text style={MatchingStyles.myDataValue}>
                    {availability?.length
                        ? availability.join(', ')
                        : '-'}
                </Text>
            </View>
        </FloatingBackgroundCard>
    );
};

export default MyData;
