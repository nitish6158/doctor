import { StyleSheet } from 'react-native';


import { Colors, ResponsiveFont, Fonts, WindowWidth as wp } from '../../../../../assets';

export const BankFormStyles = StyleSheet.create({
    background: {
        flex: 1,
        width: '100%',
        height: '100%',
    },
    // topView: {
    //     flex: 1.5,
    //     justifyContent: 'center',
    //     alignItems: 'center'
    // },
    topView: {
        flex: 1.5,
        justifyContent: 'space-around',
        alignItems: 'center',
        flexDirection: 'row',
    },
    bottomView: {
        flex: 9,
        width: '100%',
    },
    textStyle: {
        fontFamily: Fonts.Bold,
        fontSize: ResponsiveFont(14),
        lineHeight: ResponsiveFont(50),
        color: Colors.black,
    },
    tabNameContainer1: {
        width: '20%',
        alignItems: 'center',
        alignItems: 'flex-start',
    },

    tabNameContainer: {
        width: '65%',
        alignItems: 'center',
        alignItems: 'flex-start',
    },
    header: {
        flex: 1,
    },
    header5: {
        position: 'relative',
        justifyContent: 'center'
    },
    backIconContainer: {
        position: 'absolute',
        left: 0,
        paddingHorizontal: 16,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    },
    backIcon: {
        width: wp * 5 / 100,
        height: wp * 5 / 100,
        resizeMode: 'contain',
    },
    centerContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    tabName: {
        fontFamily: Fonts.Medium,
        fontSize: ResponsiveFont(22),
        color: Colors.white,
    },
});