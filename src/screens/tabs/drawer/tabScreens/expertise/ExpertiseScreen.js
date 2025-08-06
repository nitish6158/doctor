//import liraries
import React, { Component, useState } from 'react';
import { View, ScrollView, Text, ImageBackground, TouchableOpacity, Image, FlatList, I18nManager } from 'react-native';
import AppWrapper from '../../../../../components/AppWrapper';
import { Images } from '../../../../../assets';
import { ExpertiseStyles } from './ExpertiseStyles';
import { Loader } from '../../../../../components/modal';
import { useTranslation } from '../../../../../components/customhooks';
import { connect } from 'react-redux';
import { CustomTextInput } from '../../../../../components/input';

const ExpertiseScreen = (props) => {
    const t = useTranslation()
    const [expertiseArray, setExpertiseArray] = useState([
        t('Cardiology')
    ])
    const handleInputChange = (text, index) => {
        const newArray = [...expertiseArray];
        newArray[index] = text;
        setExpertiseArray(newArray);
    };

    const handleDelete = (index) => {
        const newArray = [...expertiseArray];
        newArray.splice(index, 1);
        setExpertiseArray(newArray);
    };

    const renderExperties = ({ item, index }) => {
        return (
            <View style={ExpertiseStyles.inputCont}>
                <CustomTextInput
                    placeholder={t('Enter')}
                    value={item}
                    onChangeText={(text) => handleInputChange(text, index)}
                    deleteIconEnable={true}
                    onPressDelete={() => handleDelete(index)}
                    width='100%'
                    icon={false}
                />
            </View>

        );
    };

    const renderFooter = () => (
        <TouchableOpacity
            onPress={() => {
                console.log("Saving:", expertiseArray);
            }}
            style={ExpertiseStyles.button}
        >
            <Text style={ExpertiseStyles.buttonText}>{t('AddExpertise')}</Text>
        </TouchableOpacity>
    );

    return (
        <AppWrapper>
            <ImageBackground
                source={Images.backgroundImage}
                style={ExpertiseStyles.background}
                resizeMode="cover">
                <View style={ExpertiseStyles.header}>
                    <View style={ExpertiseStyles.header5}>
                        <TouchableOpacity
                            style={ExpertiseStyles.backIconContainer}
                            onPress={() => {
                                props.navigation.goBack();
                            }}>
                            <Image
                                source={Images.back_Icon}
                                style={[
                                    ExpertiseStyles.backIcon,
                                    {
                                        transform: [
                                            {
                                                scaleX: I18nManager.isRTL ? -1 : 1
                                            }
                                        ]
                                    }
                                ]}
                            />
                        </TouchableOpacity>
                        <View style={ExpertiseStyles.centerContainer}>
                            <Text style={ExpertiseStyles.tabName}>{t('MyExpertise')}</Text>
                        </View>
                    </View>
                </View>

                <View style={ExpertiseStyles.bottomView}>
                    <ScrollView contentContainerStyle={{
                        flexGrow: 1,
                        // paddingBottom:'30%'
                    }}
                        showsVerticalScrollIndicator={false}
                    >
                        <View style={ExpertiseStyles.floaterContainer}>
                            <View style={ExpertiseStyles.templateImg}>
                                <Image
                                    source={Images.expertise}
                                    style={ExpertiseStyles.template}
                                />
                            </View>
                            <View style={ExpertiseStyles.headingCont}>
                                <Text style={ExpertiseStyles.heading}>{t('WhatTreatmentsOrProcedures')}</Text>
                            </View>

                            <View style={ExpertiseStyles.heading2}>
                                <Text style={ExpertiseStyles.slotText2}>{t('Expertise')}</Text>
                                <TouchableOpacity
                                    onPress={() => {
                                        setExpertiseArray([...expertiseArray, '']);
                                    }}
                                >
                                    <Image source={Images.icon_plus}
                                        style={ExpertiseStyles.iconStyle} />
                                </TouchableOpacity>
                            </View>

                            <FlatList
                                data={expertiseArray}
                                renderItem={renderExperties}
                                contentContainerStyle={ExpertiseStyles.listContainer}
                                showsVerticalScrollIndicator={false}
                                scrollEnabled={false}
                                ListFooterComponent={
                                    (expertiseArray.length > 0
                                        && expertiseArray.every(item => item.trim() !== '')
                                    ) ? renderFooter() : null}
                            />
                        </View>
                    </ScrollView>
                </View>
            </ImageBackground>
        </AppWrapper>);
};

const mapStateToProps = state => ({
    userData: state.authReducer.userData,
    userId: state.authReducer.userId,
    appLanguage: state.authReducer.appLanguage,
});

const mapDispatchToProps = {

};

export default connect(mapStateToProps, mapDispatchToProps)(ExpertiseScreen);
