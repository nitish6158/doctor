// matching/MatchItems.js

import React from 'react';
import {
    View,
    Text,
    FlatList,
    Image,
} from 'react-native';
import { MatchingStyles } from './MatchingStyles';
import { ListingCard } from '../../../components/card';
import { Images } from '../../../assets';
import { useTranslation } from '../../../components/customhooks';

const MatchItems = ({
    data = [],
    loading = false,
}) => {
    const t = useTranslation();

    /* =========================
       EMPTY STATE
    ========================== */
    if (!loading && (!data || data.length === 0)) {
        return (
            <View style={MatchingStyles.emptyContainer}>
                <Image
                    source={Images.no_data_found}
                    style={MatchingStyles.emptyImage}
                    resizeMode="contain"
                />
                <Text style={MatchingStyles.emptyText}>
                    {t('NoMatchingClinicsFound')}
                </Text>
            </View>
        );
    }

    /* =========================
       LIST
    ========================== */
    return (
        <FlatList
            data={data}
            keyExtractor={item => item?.id?.toString()}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={MatchingStyles.matchListContainer}
            renderItem={({ item }) => (
                <ListingCard customStyles={MatchingStyles.matchCard}>
                    {/* Clinic Name */}
                    <Text style={MatchingStyles.matchTitle}>
                        {item?.clinicName || '-'}
                    </Text>

                    {/* Address */}
                    <Text style={MatchingStyles.matchSubText}>
                        {item?.address || '-'}
                    </Text>

                    {/* Job Details */}
                    <View style={MatchingStyles.matchRow}>
                        <Text style={MatchingStyles.matchLabel}>
                            {t('City')}
                        </Text>
                        <Text style={MatchingStyles.matchValue}>
                            {item?.city?.name || item?.city || '-'}
                        </Text>
                    </View>

                    <View style={MatchingStyles.matchRow}>
                        <Text style={MatchingStyles.matchLabel}>
                            {t('Specialization')}
                        </Text>
                        <Text style={MatchingStyles.matchValue}>
                            {item?.specialization || '-'}
                        </Text>
                    </View>

                    <View style={MatchingStyles.matchRow}>
                        <Text style={MatchingStyles.matchLabel}>
                            {t('Availability')}
                        </Text>
                        <Text style={MatchingStyles.matchValue}>
                            {item?.availability?.length
                                ? item.availability.join(', ')
                                : '-'}
                        </Text>
                    </View>
                </ListingCard>
            )}
        />
    );
};

export default MatchItems;
