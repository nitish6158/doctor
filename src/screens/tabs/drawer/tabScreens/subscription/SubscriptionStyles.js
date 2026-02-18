
import { StyleSheet } from 'react-native';
import {
    WindowWidth as wp,
    WindowHeight as hp,
    Colors,
    Fonts,
    ResponsiveFont,
} from '../../../../../assets';
export const SubscriptionStyles = StyleSheet.create({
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
        textAlign: 'left'
    },
    floaterContainer: {
        flex: 1,
        width: '100%',
        alignSelf: 'center',
        alignItems: 'center',
        borderTopRightRadius: 30,
        borderTopLeftRadius: 30,
        backgroundColor: Colors.white,
    },
    bottomView: {
        flex: 8.5,
    },
    NoDataFound: {
        width: wp * 40 / 100,
        height: wp * 40 / 100,
        resizeMode: 'contain'
    },
    template: {
        width: wp * 50 / 100,
        height: wp * 50 / 100,
        resizeMode: 'contain'
    },
    listContainer: {
        alignSelf: 'center',
        paddingBottom: wp * 10 / 100,
    },
    templateImg: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 25
    },
    NoDataFoundContainer: {
        // paddingVertical: '45%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    subsCard: {
        width: wp * 95 / 100,
        alignItems: 'center',
        borderRadius: wp * 5 / 100,
        backgroundColor: Colors.white,
        marginVertical: wp * 1.5 / 100,
        flexDirection: 'row',
        paddingHorizontal: '2.5%',
        paddingVertical: '5%',
        justifyContent: 'space-between',
    },
    subsCard1: {
        width: wp * 95 / 100,
        // alignItems: 'center',
        borderRadius: wp * 5 / 100,
        backgroundColor: Colors.white,
        marginVertical: wp * 1.5 / 100,
        // flexDirection: 'row',
        // paddingHorizontal: '2.5%',
        // paddingVertical: '5%',
        paddingLeft: '2.5%',
        paddingTop: '5%',
        justifyContent: 'space-between',
    },
    firstPart1: {
        flexDirection: 'row',
        // alignItems: 'center',
        maxWidth: '100%',
    },
    detailCont4: {
        width: '100%',
        // marginLeft: '5%',
        marginTop: '2%'
    },
       firstPart: {
        flexDirection: 'row',
        alignItems: 'center',
        maxWidth: '60%',
    },
    detailCont: {
        width: '100%',
        marginLeft: '5%',
    },
    detailCont2: {
        marginTop: "2%",
        alignSelf: 'flex-end',
        padding: '2%',
        alignItems: 'center',
        borderRadius: wp * 2.5 / 100,
    },
    iconStyle: {
        resizeMode: 'contain',
        width: (wp * 5.5) / 100,
        height: (wp * 5.5) / 100
    },
    slotText: {
        fontFamily: Fonts.SemiBold,
        fontSize: ResponsiveFont(18),
        color: Colors.black,
        textAlign: 'left'
    },
    planName: {
        fontFamily: Fonts.SemiBold,
        fontSize: ResponsiveFont(16),
        color: Colors.black,
        textAlign: 'left'
    },
    expireName: {
        fontFamily: Fonts.SemiBold,
        fontSize: ResponsiveFont(15),
        color: Colors.red,
        textAlign: 'left'
    },
    planDis: {
        fontFamily: Fonts.SemiBold,
        fontSize: ResponsiveFont(12),
        color: Colors.black,
        textAlign: 'left'
    },
    planPrice: {
        fontFamily: Fonts.Bold,
        fontSize: ResponsiveFont(18),
        color: Colors.font_blue,
        maxWidth: '40%',
        textAlign: 'left'
    },
    planDur: {
        fontFamily: Fonts.Bold,
        fontSize: ResponsiveFont(12),
        color: Colors.black,
        textAlign: 'left'
    },
    cardContainer: {
        width: '100%',
        padding: '2.5%'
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
        textAlign: 'left'
    },
});