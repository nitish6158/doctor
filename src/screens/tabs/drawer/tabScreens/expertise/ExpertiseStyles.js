
import { WindowWidth as wp, Colors, ResponsiveFont, Fonts } from '../../../../../assets';
import { StyleSheet } from 'react-native';

export const ExpertiseStyles = StyleSheet.create({
    background: {
        flex: 1,
        width: '100%',
        height: '100%',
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
    floaterContainer: {
        flex: 1,
        width: '100%',
        alignSelf: 'center',
        alignItems: 'center',
        borderTopRightRadius: 30,
        borderTopLeftRadius: 30,
        backgroundColor: Colors.white,
        paddingVertical: '2%'
    },
    bottomView: {
        flex: 9.5,
    },
    NoDataFound: {
        width: wp * 40 / 100,
        height: wp * 40 / 100,
        resizeMode: 'contain'
    },
    template: {
        width: wp * 60 / 100,
        height: wp * 60 / 100,
        resizeMode: 'contain'
    },
    templateImg: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 5
    },
    headingCont: {
        width: '100%',
        alignItems: 'center'
    },
    heading: {
        fontFamily: Fonts.SemiBold,
        fontSize: ResponsiveFont(30),
        color: Colors.black,
        lineHeight: ResponsiveFont(45),
        width: '90%',
    },
    heading2: {
        width: '95%',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: '2.5%',
        alignSelf: 'center',
    },
    slotText2: {
        fontFamily: Fonts.SemiBold,
        fontSize: ResponsiveFont(14),
        color: Colors.black,
    },
    iconStyle: {
        width: wp * 5 / 100,
        height: wp * 5 / 100,
        resizeMode: 'contain'
    },
    inputCont: {
        width: '100%',
        alignItems: 'center',
    },
    button: {
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
        backgroundColor: Colors.blue,
        paddingVertical: ResponsiveFont(20),
        alignSelf: 'center',
        width: wp * 95 / 100,
        borderRadius: wp * 3 / 100,
        marginVertical: wp * 1.5 / 100,
        paddingHorizontal: '2.5%',
        paddingVertical: '5%',
    },
    buttonText: {
        fontFamily: Fonts.SemiBold,
        fontSize: ResponsiveFont(18),
        color: Colors.white,
    },
    expertiseHeading: {
        fontFamily: Fonts.SemiBold,
        fontSize: ResponsiveFont(14),
        color: Colors.blue,

    },
    listContainer: {
        alignSelf: 'center',
        paddingBottom: wp * 30 / 100,
        // backgroundColor:'red',
        width: wp * 95 / 100
    },
});