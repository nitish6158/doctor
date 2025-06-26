import { WindowWidth as wp, Colors, ResponsiveFont, Fonts } from '../../../../../assets';
import { StyleSheet } from 'react-native';

export const LanguageStyles = StyleSheet.create({
    background: {
        flex: 1,
        width: '100%',
        height: '100%',
    },
    topView: {
        flex: 1.5,
        justifyContent: 'space-around',
        alignItems: 'center',
        flexDirection: 'row',
    },
    bottomView: {
        flex: 8.5,
        width: '100%',
        alignItems: 'center'
    },
    tabNameContainer: {
        width: '65%',
        alignItems: 'center',
        alignItems: 'flex-start',
    },
    tabNameContainer1: {
        width: '35%',
        alignItems: 'center',
        alignItems: 'flex-start'
    },
    textContainer: {
        flexDirection: 'row',
        paddingVertical: (wp * 6) / 100,
        width: '90%',
        // flex:4,
    },
    heading: {
        fontFamily: Fonts.Bold,
        fontSize: ResponsiveFont(24),
        lineHeight: ResponsiveFont(40),
        color: Colors.black,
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