import { ActivityIndicator, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Colors } from '../../../../../assets';

const ButtonComp = ({
    text = 'DONE',
    onPress = () => { },
    disabled = false,
    btnStyle = {},
    isLoading = false,
    fontColor= 'white',
}) => {
    return (
        <TouchableOpacity
            onPress={onPress}
            style={{
                ...styles.container,
                backgroundColor: !disabled ? '#D7654D' : 'grey',
                ...btnStyle,
            }}
            disabled={disabled}
        >
            {isLoading ? <ActivityIndicator size={'small'} color={Colors.white}/> : <Text style={[styles.textStyle,{color:fontColor}]}>{text}</Text>}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        height: 42,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    textStyle: {
        fontWeight: 'bold',
        fontSize: 16,
        color: 'white',
    }
});

export default ButtonComp;
