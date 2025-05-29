import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Image } from 'react-native';
import {
    Colors,
    Fonts,
    ResponsiveFont,
    WindowHeight as hp,
    WindowWidth as wp,
    Images,
} from '../../assets';
import { I18nManager } from 'react-native';
import { CustomDropdown } from '../dropdown';
import { FILE_BASE_URL } from '../../Redux/config';
export const MobileNumberInput = ({
    heading,
    value,
    onChangePhone,
    selectedCode,
    onChangeCode,
    countries = [],
    required = false,
    editable = true,
    codeDisable = false,
    dropdown = false,
    dropdownHeading = 'Select',
    inboxPlaceHolder = 'Enter Number',
}) => {
    const [isFocused, setIsFocused] = useState(false);
    const getMaxLength = () => {
        switch (selectedCode?.code) {
            case '+966': return 9;  // Saudi
            case '+971': return 9;  // UAE
            case '+33': return 9;  // France
            case '+91': return 10; // India
            case '+49': return 11; // Germany (max length of mobile numbers)
            case '+44': return 10; // UK
            default: return 12; // Fallback
        }
    };

    return (
        <View style={{ marginVertical: '2%' }}>
            <View style={{ flexDirection: "row", alignItems: 'center' }}>
                <Text style={styles.heading}>{heading}</Text>
                {required &&
                    <Text style={styles.heading2}>*</Text>

                }
            </View>
            <View style={[styles.container, {
                borderColor: isFocused ? Colors.blue : Colors.borderColor2,
            }]}>
                {/* Country Code Dropdown */}

                {
                    dropdown ?
                        <View style={{
                            width: '25%',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            flexDirection: "row",
                            borderRightColor: Colors.black,
                        }}>
                            <CustomDropdown
                                headingLine={false}
                                heading={''}
                                placeholder={dropdownHeading}
                                options={countries}
                                selectedValue={selectedCode}
                                onValueChange={(newVal) => {
                                    onChangeCode(newVal);
                                }}
                                type="phone"
                                width="100%"
                                // borderRadius={10}
                                // style={{ borderRightWidth: 1, borderColor: Colors.borderColor2 }}
                                // textStyle={{ fontSize: ResponsiveFont(14) }}
                                // containerstyle={{ marginBottom: 1 }}
                                editable={!codeDisable}
                                borderRadius={0}
                                borderWidth={0}
                                extraStyle={{
                                    width: '100%',
                                    borderRightWidth: 1,
                                    borderRightColor: Colors.black,
                                    paddingVertical: wp * 0.5 / 100,
                                }}
                            />

                        </View>
                        :
                        <View style={{
                            width: '25%',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            flexDirection: "row",
                            borderRightWidth: 1,
                            borderRightColor: Colors.black,
                            paddingVertical: wp * 3 / 100,
                            paddingHorizontal: wp * 3 / 100,
                        }}>
                            {/* <CustomDropdown
                        heading={''}
                        placeholder={"Select"}
                        options={countries}
                        selectedValue={selectedCode}
                        onValueChange={(newVal) => {
                            onChangeCode(newVal);
                        }}
                        type="phone"
                        width="100%"
                        borderRadius={10}
                        // style={{ borderRightWidth: 1, borderColor: Colors.borderColor2 }}
                        textStyle={{ fontSize: ResponsiveFont(14) }}
                        containerstyle={{ marginBottom: 1 }}
                        editable={!codeDisable}
                    /> */}
                            {selectedCode ?
                                <View style={styles.flagContainer}>
                                    <Image
                                        source={{ uri: FILE_BASE_URL + selectedCode.logo }}
                                        style={styles.flag}
                                    />
                                </View>
                                :
                                <Image
                                    source={Images.icon_select_contry_deactive}
                                    style={styles.flag2}
                                />
                            }
                            <Text style={styles.dropdownText}>
                                {selectedCode?.code || dropdownHeading}
                            </Text>
                        </View>
                }




                {/* Mobile Number Input */}
                <View style={styles.inputContainer}>
                    <Image
                        source={isFocused ? Images.icon_mobile_active : Images.icon_mobile_deactive}
                        style={styles.icon}
                    />
                    <TextInput
                        style={[
                            styles.input,
                            {
                                textAlign: I18nManager.isRTL ? 'right' : 'left',
                                writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr', // 👈 This is the key!
                            }
                        ]} 
                        placeholder={inboxPlaceHolder}
                        placeholderTextColor={Colors.placeholder_color}
                        value={value}
                        onChangeText={onChangePhone}
                        keyboardType="phone-pad"
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setIsFocused(false)}
                        maxLength={15}
                        editable={editable}
                    />
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    heading: {
        fontFamily: Fonts.Bold,
        fontSize: ResponsiveFont(13),
        color: Colors.black,
        marginBottom: 4,
    },
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: 16,
        height: hp * 0.07,
        overflow: 'hidden',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: wp * 2 / 100,
        flex: 1,
    },
    input: {
        flex: 1,
        fontSize: ResponsiveFont(14),
        fontFamily: Fonts.Regular,
        color: Colors.black,
    },
    icon: {
        width: (wp * 4.6) / 100,
        height: (wp * 4.6) / 100,
        resizeMode: 'contain',
        marginRight: wp * 2 / 100,
    },
    heading2: {
        fontFamily: Fonts.Bold,
        fontSize: ResponsiveFont(20),
        lineHeight: ResponsiveFont(17.5),
        color: Colors.red2
    },
    flagContainer: {
        width: (wp * 10) / 100,
    },
    flag: {
        width: (wp * 8) / 100,
        height: (wp * 8) / 100,
        borderRadius: wp * 30 / 100,
    },
    flag2: {
        width: (wp * 5) / 100,
        height: (wp * 5) / 100,
    },
    dropdownText: {
        fontFamily: Fonts.Bold,
        fontSize: ResponsiveFont(16),
        marginLeft: '7%',
        color: Colors.black,
        width: wp * 15 / 100,

    },
});

