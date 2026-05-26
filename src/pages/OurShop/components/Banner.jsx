import CountdownTimer from '@components/CountdownTimer/CountdownTimer';
import styles from '../styles.module.scss';
import Button from '@components/Button/Button';

function Banner() {
    const { containerBanner, contentBox, title, boxBtn, countDownBox } = styles;
    const targetDate = '2025-01-29T00:00:00';

    return (
        <>
            <div className={containerBanner}>
                <div className={contentBox}>
                    <div className={countDownBox}>
                        <CountdownTimer targetDate={targetDate} />
                    </div>
                    <div className={title}>Discount this month</div>

                    <div className={boxBtn}>
                        <Button content='Buy Now' />
                    </div>
                </div>
            </div>
        </>
    );
}

export default Banner;
